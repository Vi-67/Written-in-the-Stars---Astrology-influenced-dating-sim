export default function ChoicesPanel({
  choices,
  selectedChoiceIndex,
  choiceRefs,
  onChoose,
}) {
  return (
    <aside className="vn-choices-panel">
      <div className="vn-choices-title">✦ ESCOLHE O TEU DESTINO ✦</div>

      <div className="vn-choices">
        {choices.map((choice, index) => (
          <button
            key={index}
            ref={(element) => {
              choiceRefs.current[index] = element;
            }}
            className={
              selectedChoiceIndex === index
                ? "vn-choice is-selected"
                : "vn-choice"
            }
            onClick={() => onChoose(choice)}
          >
            {choice.text}
          </button>
        ))}
      </div>
    </aside>
  );
}
