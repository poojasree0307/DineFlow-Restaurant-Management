export default function Spinner({ size = 40, text }) {
  return (
    <div className="spinner-wrap">
      <span className="spinner" style={{ width: size, height: size }} />
      {text && <p className="spinner-text">{text}</p>}
    </div>
  );
}
