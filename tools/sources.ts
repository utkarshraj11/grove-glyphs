// What's in the set and where each logo's shape comes from. Only drafting reads
// this: once an icon is in icons/, its text file is the source of truth.
import { readFileSync } from 'node:fs';
import { join } from 'node:path';
import { fileURLToPath } from 'node:url';

export interface Source { id: string; title: string; group: string; from: `si:${string}` | `dv:${string}`; color?: string }

const set = (group: string, ...rows: [id: string, title: string, from: Source['from'], color?: string][]): Source[] =>
  rows.map(([id, title, from, color]) => ({ id, title, group, from, color }));

export const SOURCES: readonly Source[] = [
  ...set('Languages',
    ['typescript', 'TypeScript', 'si:typescript'], ['javascript', 'JavaScript', 'si:javascript'], ['python', 'Python', 'si:python'],
    ['java', 'Java', 'dv:java/java-plain', '#EA2D2E'], ['c', 'C', 'si:c'], ['groovy', 'Groovy', 'si:apachegroovy'],
    ['bash', 'Bash', 'si:gnubash'], ['html', 'HTML', 'si:html5'], ['css', 'CSS', 'si:css']),
  ...set('Frameworks',
    ['react', 'React', 'si:react'], ['nodejs', 'Node.js', 'si:nodedotjs'], ['nestjs', 'NestJS', 'si:nestjs'], ['express', 'Express', 'si:express'],
    ['spring-boot', 'Spring Boot', 'si:springboot'], ['flask', 'Flask', 'si:flask'], ['dapr', 'Dapr', 'si:dapr'], ['socketio', 'Socket.IO', 'si:socketdotio'],
    ['prisma', 'Prisma', 'si:prisma'], ['typeorm', 'TypeORM', 'si:typeorm'], ['jest', 'Jest', 'si:jest'], ['ant-design', 'Ant Design', 'si:antdesign']),
  ...set('ML and AI',
    ['pytorch', 'PyTorch', 'si:pytorch'], ['tensorflow', 'TensorFlow', 'si:tensorflow'], ['keras', 'Keras', 'si:keras'], ['scikit-learn', 'scikit-learn', 'si:scikitlearn'],
    ['pandas', 'pandas', 'si:pandas'], ['numpy', 'NumPy', 'si:numpy', '#4DABCF'], ['opencv', 'OpenCV', 'si:opencv'], ['hugging-face', 'Hugging Face', 'si:huggingface'],
    ['ollama', 'Ollama', 'si:ollama'], ['claude', 'Claude', 'si:claude'], ['claude-code', 'Claude Code', 'si:claudecode'], ['cursor', 'Cursor', 'si:cursor'],
    ['github-copilot', 'GitHub Copilot', 'si:githubcopilot']),
  ...set('Data',
    ['postgresql', 'PostgreSQL', 'si:postgresql'], ['sql-server', 'SQL Server', 'dv:microsoftsqlserver/microsoftsqlserver-plain', '#EE352C'], ['mongodb', 'MongoDB', 'si:mongodb'],
    ['cosmos-db', 'Cosmos DB', 'dv:cosmosdb/cosmosdb-plain', '#59B3D8'], ['redis', 'Redis', 'si:redis'], ['elasticsearch', 'Elasticsearch', 'si:elasticsearch', '#00BFB3']),
  ...set('Cloud and DevOps',
    ['azure', 'Azure', 'dv:azure/azure-plain', '#0078D4'], ['docker', 'Docker', 'si:docker', '#2496ED'], ['kubernetes', 'Kubernetes', 'si:kubernetes'], ['helm', 'Helm', 'si:helm'],
    ['terraform', 'Terraform', 'si:terraform'], ['argo-cd', 'Argo CD', 'si:argo'], ['jenkins', 'Jenkins', 'si:jenkins'], ['github-actions', 'GitHub Actions', 'si:githubactions'],
    ['istio', 'Istio', 'si:istio'], ['prometheus', 'Prometheus', 'si:prometheus'], ['grafana', 'Grafana', 'si:grafana'], ['git', 'Git', 'si:git'],
    ['github', 'GitHub', 'si:github'], ['linux', 'Linux', 'si:linux']),
];

const root = (pkg: string) => fileURLToPath(new URL(`../node_modules/${pkg}`, import.meta.url));
interface SimpleIcon { title: string; slug: string; hex: string; guidelines?: string; license?: { type: string; url?: string } }
const simple = new Map((JSON.parse(readFileSync(join(root('simple-icons'), 'data/simple-icons.json'), 'utf8')) as SimpleIcon[]).map(i => [i.slug, i]));

/** The logo's path data, plus what its library says about using it. */
export function load({ from, color }: Source) {
  const [lib, name] = from.split(':') as ['si' | 'dv', string];
  const file = lib === 'si' ? join(root('simple-icons'), `icons/${name}.svg`) : join(root('devicon'), `icons/${name}.svg`);
  const svg = readFileSync(file, 'utf8');
  const shapes = [...svg.matchAll(/<path\b[^>]*>/g)].map(([tag]) => ({ d: tag.match(/\sd="([^"]+)"/)![1], evenodd: /fill-rule="evenodd"/.test(tag) }));
  const info = lib === 'si' ? simple.get(name) : undefined;
  return {
    shapes, color: color ?? `#${info?.hex}`, guidelines: info?.guidelines, license: info?.license?.type,
    source: lib === 'si' ? `Simple Icons, ${name}` : `Devicon, ${name.split('/')[0]}`,
  };
}
