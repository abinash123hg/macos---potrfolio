import type { TerminalData } from "@aakash/types";

const terminal: TerminalData[] = [
  {
    id: "about",
    title: "about",
    type: "folder",
    children: [
      {
        id: "about-me",
        title: "intro.txt",
        type: "file",
        content: (
          <div className="py-1">
            <div>
              Hi, this is Abinash. I am a B.Tech student in the Computer Science
              and Engineering (AI & ML) department of Centurion University of
              Technology and Management, Bhubaneswar.
            </div>
          </div>
        )
      },
      {
        id: "about-interests",
        title: "interests.txt",
        type: "file",
        content: "AI/ML / LLM applications / RAG / MCP / AI agents / React + Python"
      },
      {
        id: "about-who-cares",
        title: "who-cares.txt",
        type: "file",
        content:
          "I'm looking for an AI/ML internship. I'm open to collaboration on AI and data-driven projects."
      },
      {
        id: "about-contact",
        title: "contact.txt",
        type: "file",
        content: (
          <ul className="list-disc ml-6">
            <li>
              Email:{" "}
              <a
                className="text-blue-300"
                href="mailto:swainabinash839@gmail.com"
                target="_blank"
                rel="noreferrer"
              >
                swainabinash839@gmail.com
              </a>
            </li>
            <li>
              Github:{" "}
              <a
                className="text-blue-300"
                href="https://github.com/abinash123hg"
                target="_blank"
                rel="noreferrer"
              >
                @abinash123hg
              </a>
            </li>
            <li>
              Linkedin:{" "}
              <a
                className="text-blue-300"
                href="https://www.linkedin.com/in/abinash-swain-a941a3330"
                target="_blank"
                rel="noreferrer"
              >
                abinash-swain
              </a>
            </li>
            <li>
              ORCID:{" "}
              <a
                className="text-blue-300"
                href="https://orcid.org/0009-0008-2421-4739"
                target="_blank"
                rel="noreferrer"
              >
                0009-0008-2421-4739
              </a>
            </li>
          </ul>
        )
      }
    ]
  },
  {
    id: "about-dream",
    title: "my-dream.cpp",
    type: "file",
    content: (
      <div className="py-1">
        <div>
          <span className="text-yellow-400">while</span>(
          <span className="text-blue-400">sleeping</span>) <span>{"{"}</span>
        </div>
        <div>
          <span className="text-blue-400 ml-9">money</span>
          <span className="text-yellow-400">++</span>;
        </div>
        <div>
          <span>{"}"}</span>
        </div>
      </div>
    )
  }
];

export default terminal;
