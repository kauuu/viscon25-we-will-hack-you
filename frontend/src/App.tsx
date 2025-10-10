import "./App.css";
import BingoBoard from "./components/BingoBoard";
import BraintrotVideo from "./components/BraintrotVideo";

const App = () => {
  return (
    <main className="app">
      <div className="left-panel">
        <h1>Boring Lecture BINGO</h1>
        <BingoBoard />
      </div>
      <div className="right-panel">
        <BraintrotVideo />
      </div>
    </main>
  );
};

export default App;