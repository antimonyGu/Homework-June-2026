import { connect } from 'react-redux'
import { increment, decrement } from '../store/counterSlice'

// Classic connect() HOC API (requirement 5).
// Receives `count`, `onIncrement`, `onDecrement` as props from connect.
function ConnectedControls({ count, onIncrement, onDecrement }) {
  return (
    <section className="rounded-2xl bg-white p-6 shadow">
      <h2 className="mb-1 text-lg font-bold text-slate-800">
        connect() + mapDispatchToProps
      </h2>
      <p className="mb-4 text-sm text-slate-500">
        count via <code className="rounded bg-slate-100 px-1">mapStateToProps</code>:{' '}
        <span className="font-semibold text-indigo-600">{count}</span>
      </p>
      <div className="flex gap-3">
        <button
          type="button"
          onClick={onIncrement}
          className="flex-1 rounded-xl bg-indigo-600 py-2 font-semibold text-white shadow transition hover:bg-indigo-500 active:scale-95"
        >
          + Increment
        </button>
        <button
          type="button"
          onClick={onDecrement}
          className="flex-1 rounded-xl bg-rose-500 py-2 font-semibold text-white shadow transition hover:bg-rose-400 active:scale-95"
        >
          − Decrement
        </button>
      </div>
    </section>
  )
}

// mapStateToProps: picks slices of store state and injects them as props;
// re-renders the component whenever the selected state changes (requirement 4).
const mapStateToProps = (state) => ({
  count: state.counter.value,
})

// mapDispatchToProps (object shorthand): each action creator is wrapped in
// dispatch, so calling the prop dispatches the action (requirement 5).
const mapDispatchToProps = {
  onIncrement: increment,
  onDecrement: decrement,
}

export default connect(mapStateToProps, mapDispatchToProps)(ConnectedControls)
