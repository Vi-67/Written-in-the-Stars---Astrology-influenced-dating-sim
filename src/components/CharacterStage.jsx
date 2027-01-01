export default function CharacterStage({ background }) {
  return (
    <>
      <div
        className="vn-background"
        style={
          background
            ? { backgroundImage: `url("/images/${background}")` }
            : undefined
        }
      />

      <div className="vn-character-area">
        <img
          className="vn-character-sprite"
          src="/images/main-character.png"
          alt="Personagem principal"
        />
      </div>
    </>
  );
}
