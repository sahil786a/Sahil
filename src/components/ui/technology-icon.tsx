import type { IconType } from "react-icons";
import {
  SiReact,
  SiNextdotjs,
  SiNodedotjs,
  SiExpress,
  SiMongodb,
  SiJavascript,
  SiTailwindcss,
  SiGithub,
  SiGit,
  SiHtml5,
  SiCss,
  SiMysql,
  SiGooglegemini,
  SiLangchain,
  SiLanggraph,
  SiVercel,
  SiRender,
  SiJest,
  SiMongoose,
  SiZod,
  SiJsonwebtokens,
  SiNpm,
  SiPostman,
} from "react-icons/si";
import { RiOpenaiFill } from "react-icons/ri";
import {
  VscVscode,
  VscServerProcess,
  VscDatabase,
  VscBeaker,
  VscGitPullRequest,
} from "react-icons/vsc";
const icons: Record<string, [IconType, string?]> = {
  React: [SiReact, "#149aba"],
  "Next.js": [SiNextdotjs],
  "Node.js": [SiNodedotjs, "#518945"],
  "Express.js": [SiExpress],
  MongoDB: [SiMongodb, "#409456"],
  JavaScript: [SiJavascript, "#d5ad16"],
  "Tailwind CSS": [SiTailwindcss, "#19a6c3"],
  GitHub: [SiGithub],
  Git: [SiGit, "#dd5234"],
  HTML5: [SiHtml5, "#dd5027"],
  CSS3: [SiCss, "#6245ac"],
  MySQL: [SiMysql, "#17668b"],
  "Gemini API": [SiGooglegemini, "#5782cf"],
  "OpenAI API": [RiOpenaiFill],
  LangChain: [SiLangchain],
  LangGraph: [SiLanggraph],
  Vercel: [SiVercel],
  Render: [SiRender],
  Jest: [SiJest, "#97364b"],
  Mongoose: [SiMongoose, "#943232"],
  Zod: [SiZod, "#4467ae"],
  JWT: [SiJsonwebtokens],
  npm: [SiNpm, "#ba3030"],
  Postman: [SiPostman, "#e65928"],
  "VS Code": [VscVscode, "#2786bf"],
  RAG: [VscDatabase],
  Supertest: [VscBeaker],
  "CI/CD fundamentals": [VscGitPullRequest],
};
export default function Tech({
  name,
  size = 18,
}: {
  name: string;
  size?: number;
}) {
  const [Icon, color] = icons[
    name.replace("React.js", "React").replace(" Atlas", "")
  ] ?? [VscServerProcess];
  return <Icon size={size} color={color} aria-hidden />;
}
