
export default function DialogueBox({ scene }) {
  return (
    <div className="vn-dialogue-box">
      <div className="vn-dialogue-header">
        <span className="vn-character-name">
          {scene?.speaker || "Narrador"}
        </span>

        <span className="vn-chapter">
          WRITTEN IN THE STARS
        </span>
      </div>

      <div className="vn-dialogue-text">
        <p>{scene?.text || ""}</p>
      </div>
    </div>
  );
}
