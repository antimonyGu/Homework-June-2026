# HW12 Notes — MongoDB and Mongoose 问答练习

## 1. What is MongoDB? What kind of data model does it use?

MongoDB is a NoSQL, document-oriented database. Instead of rows in tables, it stores data as flexible, JSON-like documents (BSON) grouped into collections. Documents in the same collection do not have to share an identical schema, which makes it easy to evolve the data model and to store nested/hierarchical data directly. It is a good fit when your data maps naturally to objects in application code, and it scales horizontally through sharding. The tradeoff is that it has weaker support for multi-document joins and cross-entity constraints than relational databases.

## 2. What is BSON? How is it related to JSON?

BSON stands for "Binary JSON" — it is the binary serialization format MongoDB uses to store documents and to send them over the wire. It is a superset of JSON: everything JSON can express fits in BSON, but BSON adds extra types that JSON lacks, such as `ObjectId`, `Date`, 32/64-bit integers, `Decimal128`, and binary data. Being binary, it is faster for the server to traverse and index than raw JSON text. A common pitfall: dates and ObjectIds look like strings once serialized to JSON in an API response, but in the database they are distinct BSON types, so querying with a plain string won't match a real `Date` or `ObjectId` field.

## 3. Database vs Collection vs Document vs Field in MongoDB.

A MongoDB server hosts multiple **databases**, each an isolated namespace (e.g. `hw12`). A database contains **collections**, which are groups of related documents (e.g. `users`, `tasks`). A **document** is a single BSON record inside a collection — the unit you insert, query, and update. A **field** is a key/value pair inside a document, and fields can hold nested documents or arrays. Unlike SQL tables, a collection does not enforce that all documents have the same fields — schema discipline comes from your application (or Mongoose).

## 4. How do MongoDB concepts compare with SQL database, table, row, and column?

The rough mapping is: database ↔ database, collection ↔ table, document ↔ row, field ↔ column. The key differences are that documents are schemaless from the database's point of view and can nest data, while SQL rows are flat and their columns are fixed by the table definition. There's no direct equivalent of `JOIN` — MongoDB encourages embedding related data in one document, and offers `$lookup` (aggregation) or application-side `populate` when you do reference across collections. Foreign keys and cross-table constraints also don't exist natively; referential integrity is the application's job.

## 5. What is `_id` in MongoDB? When is it generated?

`_id` is the mandatory primary-key field of every document; it must be unique within its collection and is backed by an automatic unique index. If you don't provide one, the driver (client side, before the insert is sent) generates an `ObjectId` — a 12-byte value encoding a timestamp, random values, and a counter, so it's roughly time-ordered. Because the driver generates it, you already know the new document's id before the server even responds. You can supply your own `_id` (a string, number, etc.), but it can never be changed after insert, and reusing an existing value throws a duplicate key error.

## 6. What is the difference between `insertOne` and `insertMany`?

`insertOne` inserts a single document; `insertMany` inserts an array of documents in one round trip, which is far more efficient for bulk loads. `insertMany` has an important `ordered` option: with `ordered: true` (the default) it stops at the first failing document, while `ordered: false` continues past failures (e.g. duplicate keys) and reports all errors at the end. A common pitfall is assuming `insertMany` is atomic — it is not; some documents may be inserted even when the call throws, so you should inspect the error's write results.

## 7. What is the difference between `find` and `findOne`?

`findOne` returns the first matching document (or `null` if nothing matches). `find` returns a cursor over **all** matching documents, which you consume with `toArray()`, iteration, or cursor methods like `sort/skip/limit` (in Mongoose, `find` resolves to an array of docs). A frequent bug is forgetting that the native driver's `find` doesn't return data directly — you must exhaust the cursor. Use `findOne` when you expect at most one result (e.g. lookup by unique email); use `find` for lists, and remember that "no match" is `null` for `findOne` but an empty array/cursor for `find`.

## 8. Why does `updateOne` usually need `$set`? What happens if you forget `$set`?

`$set` tells MongoDB to modify only the listed fields and leave the rest of the document intact. In the native driver, `updateOne` requires an update-operator document (`$set`, `$inc`, `$push`, ...) and throws if you pass a plain object — a safety net against accidentally replacing the document (full replacement is `replaceOne`). The real danger is in Mongoose and older drivers, where a plain object may be silently treated as a replacement or auto-wrapped: relying on that hides intent and can wipe every field you didn't include. So the habit to build is: updates always go through explicit operators like `$set`.

## 9. What are common MongoDB query operators such as `$eq`, `$gte`, `$in`, `$or`, `$exists`, and `$regex`?

`$eq` matches equality (usually implied: `{ age: 18 }`), and its family includes `$ne`, `$gt`, `$gte`, `$lt`, `$lte` for comparisons like `{ age: { $gte: 18 } }`. `$in` matches when a field's value is in a given list, e.g. `{ role: { $in: ['student', 'mentor'] } }`. `$or` combines multiple alternative condition objects, while implicit AND is just multiple fields in one filter. `$exists` checks whether the field is present at all (note: a field set to `null` still *exists*), and `$regex` does pattern matching on strings, e.g. case-insensitive title search. Pitfalls: `$regex` without an anchored prefix (`/^abc/`) can't use an index efficiently, and always escape user input before putting it in a regex.

## 10. What is an index in MongoDB? What are the benefits and costs?

An index is a sorted B-tree structure on one or more fields that lets MongoDB find matching documents without scanning the whole collection (IXSCAN instead of COLLSCAN). Benefits: dramatically faster reads on indexed filters and sorts, and unique indexes enforce uniqueness constraints. Costs: every insert/update/delete must also update each index, slowing writes; indexes consume RAM and disk; and too many indexes can even confuse the query planner. So you index the fields your real query patterns filter/sort on — verified with `explain('executionStats')` — rather than indexing everything "just in case."

## 11. What is a compound index? Why does field order matter?

A compound index indexes multiple fields together in a specific order, e.g. `{ status: 1, dueDate: -1 }`. Order matters because the index is sorted by the first field, then by the second within each first-field value — like a phone book sorted by last name, then first name. Queries can use the index only via a **prefix**: `{ status }` and `{ status, dueDate }` are served by this index, but a query on `dueDate` alone is not (you can't efficiently find first names in a phone book). The rule of thumb is ESR: equality fields first, then sort fields, then range fields.

## 12. When should you use MongoDB aggregation pipeline instead of processing data in JavaScript?

Use the aggregation pipeline whenever you're summarizing, grouping, joining, or reshaping *many* documents — counts by status, sums per project, top-N reports. The database can use indexes, process data where it lives, and return only the small summary, instead of shipping thousands of documents over the network into Node's memory just to reduce them to a few numbers. Aggregation is also required when the result feeds pagination or sorting on computed values. Fetch-then-process in JavaScript is fine only for small result sets or logic that genuinely can't be expressed in pipeline stages; doing analytics in JS on a large collection is a classic performance bug.

## 13. What do `$match`, `$group`, `$sort`, `$project`, `$limit`, and `$lookup` do?

`$match` filters documents, like `find` — put it first so later stages see less data and indexes can be used. `$group` aggregates documents by a key (`_id`) with accumulators like `$sum`, `$avg`, `$min/$max`, `$push`. `$sort` orders documents, `$limit` caps how many pass through, and together they implement top-N. `$project` reshapes each document — including, excluding, renaming, or computing fields. `$lookup` performs a left outer join against another collection, producing an array field of matches (usually followed by `$unwind`). Pipelines read top-to-bottom, and stage order matters both for correctness and performance.

## 14. What is Mongoose? Is it the official MongoDB driver?

Mongoose is an ODM (Object Data Modeling) library for Node.js that sits **on top of** the official MongoDB driver — it is not the driver itself; the official driver is the `mongodb` npm package, which Mongoose uses under the hood. Mongoose adds schemas, validation, type casting, middleware/hooks, populate, and virtuals — the structure the raw driver leaves to you. Use Mongoose when you want an enforced application-level schema and model conveniences; use the bare driver when you want minimal overhead or full control. Remember that Mongoose's rules (validation, hooks) exist only in your app — other clients writing to the same database bypass them entirely.

## 15. What is the difference between Schema and Model in Mongoose?

A **Schema** is the blueprint: it declares fields, types, validators, defaults, indexes, virtuals, and middleware, but it can't touch the database by itself. A **Model** is the compiled, usable class you get from `mongoose.model('User', userSchema)` — it is bound to a collection and provides the query API (`find`, `create`, `updateOne`, ...). Instances of a model are **documents**, which carry data plus methods like `save()`. A practical pitfall: everything (virtuals, hooks, indexes) must be added to the schema *before* calling `mongoose.model()`, and calling `mongoose.model('User', ...)` twice with the same name throws an OverwriteModelError.

## 16. What Mongoose schema options or validators are commonly used?

Common validators: `required`, `min`/`max` (numbers, dates), `minlength`/`maxlength` (strings), `enum` (allowed values), `match` (regex), and custom `validate` functions with custom messages. Common field options: `default`, `trim`, `lowercase`/`uppercase`, `select: false` (hide by default), `index`, and `unique`. Common schema-level options: `timestamps` (auto `createdAt`/`updatedAt`), `toJSON: { virtuals: true }`, and `_id`/`versionKey` toggles. The classic pitfall: `unique` is **not** a validator — it just creates a unique index, so violations surface as a MongoDB `E11000` duplicate key error, not a Mongoose `ValidationError`.

## 17. When does Mongoose validation run by default? How do you enable validators for update operations?

By default, validation runs on `save()` and `create()` (which calls save), and on `insertMany` — i.e. on document instances. Update queries like `updateOne`, `findByIdAndUpdate`, and `findOneAndUpdate` skip validation by default because Mongoose never loads the document; they can happily write invalid data. To validate updates, pass `{ runValidators: true }` in the query options. Even then, update validators are limited: they only check the fields present in the update, `this` inside custom validators isn't the document, and `context: 'query'` is sometimes needed — so for complex invariants it's safer to load the doc, mutate it, and `save()`.

## 18. What are Mongoose hooks / middleware? What is the difference between pre and post hooks?

Hooks are functions that run automatically around lifecycle operations — `save`, `validate`, `deleteOne`, `find`, `findOneAndUpdate`, `aggregate`, etc. `pre` hooks run **before** the operation and can modify state (hash a password, generate a slug) or abort by throwing / calling `next(err)`. `post` hooks run **after** the operation completes and receive the result — good for logging, cache invalidation, or cascading cleanup; they can't cancel the operation. Key pitfalls: query hooks (like `pre('findOneAndUpdate')`) get the **query** as `this`, not the document; and `updateOne` on the model bypasses document `save` hooks entirely, which surprises people who put logic only in `pre('save')`.

## 19. Why should you avoid arrow functions in some Mongoose hooks and virtuals?

Because Mongoose invokes hooks, virtual getters/setters, instance methods, and custom validators with `this` bound to the document (or query). Arrow functions don't have their own `this` — they capture it lexically from the surrounding module scope — so inside an arrow hook `this` is `undefined` (or the module), not your document. The result is bugs like `this.name` being undefined in a `pre('save')` slug generator or a virtual returning garbage. Use regular `function () {}` syntax anywhere Mongoose needs to bind `this`; arrow functions are fine for validators or helpers that only use their arguments.

## 20. What does `lean()` do? When would you use it?

`lean()` makes a query return plain JavaScript objects instead of full Mongoose documents. Skipping document hydration means no change tracking, no getters/setters, no virtuals, no `save()` — which makes lean queries significantly faster and lighter on memory. Use it for read-only paths: list endpoints, reports, anything you'll immediately serialize to JSON. Don't use it when you plan to modify and `save()` the result, or when you rely on virtuals/document methods (though `lean({ virtuals: true })` exists via plugin). A typical pattern: `Model.find(filter).lean()` in GET handlers, full documents in write flows.

## 21. What does `populate()` do? What are its performance tradeoffs?

`populate()` replaces stored `ObjectId` references with the actual referenced documents — e.g. a task's `assignee` id becomes the full user object; it can nest (`populate` inside `populate`) and select specific fields. Under the hood Mongoose runs **additional queries** (roughly one per populated path), then stitches results together in memory — it is not a server-side join. Tradeoffs: extra round trips and memory, which multiply with nested populates and large result sets; deeply populated list endpoints get slow. Mitigations: `select` only needed fields, paginate before populating, use `$lookup` in an aggregation for heavy joins, or embed data that is always read together instead of referencing it.

## 22. What are virtual fields in Mongoose? Why do virtuals not always appear in JSON output?

Virtuals are computed properties defined on a schema that are **not stored** in MongoDB — e.g. `displayName` derived from `name` and `role`, or a reverse relation via virtual populate. They're computed on document access, so they can't be used in queries or indexes. By default, `toJSON()`/`JSON.stringify` and `toObject()` serialize only real stored paths, so virtuals silently disappear from API responses unless you opt in with `toJSON: { virtuals: true }` (and `toObject: { virtuals: true }`) in the schema options. Also remember `lean()` results are plain objects, so virtuals don't exist on them at all without the lean-virtuals plugin.
