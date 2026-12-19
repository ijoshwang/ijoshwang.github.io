import credits from "../../../../public/notes/starlab/logos/credits.json";

export function Timeline() {
  return (
    <figure
      className="figure support fp fp-10"
      aria-label="The agents and tools I used in 2025 and 2026"
    >
      <div className="fp-time">
        {credits.timeline.map(({ period, products }) => (
          <div key={period} className="fp-era">
            <span>{period}</span>
            <ol>
              {products.map(({ icons, name }) => (
                <li className="fp-stop" key={name}>
                  <span className="fp-track">
                    <span className="fp-glyph">
                      {icons.map((icon) => (
                        <img
                          key={icon}
                          className={"fp-logo fp-" + icon.split(".")[0]}
                          width="36"
                          height="36"
                          alt=""
                          src={"/notes/starlab/logos/" + icon}
                        />
                      ))}
                    </span>
                  </span>
                  <span className="fp-label">{name}</span>
                </li>
              ))}
            </ol>
          </div>
        ))}
      </div>
    </figure>
  );
}
