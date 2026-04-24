import { Link } from "react-router-dom";

export default function Home() {
  return (
    <div className="flex items-center justify-center min-h-screen px-6">

      <div className="card text-center max-w-xl w-full">

        <h1 className="text-4xl font-bold mb-4">
          💧 JalAlert
        </h1>

        <p className="text-muted mb-6">
          Report water and civic issues easily and track them in real time.
        </p>

        <div className="flex gap-4 justify-center">

          <Link to="/complaint">
            <button className="btn-primary px-6">
              🚀 Report Issue
            </button>
          </Link>

          <Link to="/dashboard">
            <button className="btn-secondary px-6">
              📊 Dashboard
            </button>
          </Link>

        </div>

      </div>

    </div>
  );
}