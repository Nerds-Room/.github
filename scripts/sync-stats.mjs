import fs from 'node:fs';
import path from 'node:path';

const root = path.resolve(import.meta.dirname, '..');
const stats = JSON.parse(fs.readFileSync(path.join(root, 'stats.json'), 'utf8'));

function replaceBlock(content, marker, replacement) {
  const startTag = `<!-- ${marker}:START -->`;
  const endTag = `<!-- ${marker}:END -->`;
  const startIdx = content.indexOf(startTag);
  const endIdx = content.indexOf(endTag);
  if (startIdx === -1 || endIdx === -1 || endIdx < startIdx) {
    throw new Error(`Missing marker block ${marker} in target file`);
  }
  return (
    content.slice(0, startIdx + startTag.length) +
    '\n' +
    replacement.trim() +
    '\n' +
    content.slice(endIdx)
  );
}

// 1. Update profile/README.md
const readmePath = path.join(root, 'profile', 'README.md');
let readme = fs.readFileSync(readmePath, 'utf8');

const heroBlock = `**Nerds Room** (\`www.nerdsroom.org\`) is an innovation-led developer, startup, and open-source ecosystem connecting **${stats.members} builders**, founders, and industry partners across **${stats.regions}** (${stats.cities}) through **${stats.totalEvents} hackathons, buildathons, AI labs, and [Nerds Winter of Code 2027 (NWoC '27)](https://github.com/Nerds-Room/nwoc-2027)**.`;

const tableBlock = `| Pillar | Scale | Highlights |
| :--- | :---: | :--- |
| **Community** | **${stats.members} Builders** | Developers, students, AI engineers &amp; founders across ${stats.regions} |
| **Total Events** | **${stats.totalEvents} Hosted** | Flagship hackathons, buildathons, AI labs &amp; open-source sprints |
| **Hackathons** | **${stats.hackathons} Hosted** | 24-48 hr building marathons (\`Nerds AI Clash\`, \`Pune Hacks\`, \`Nerds Hack Days\`, \`Agent{a}thon\`) |
| **Buildathons** | **${stats.buildathons} Sprints** | 6-12 hr focused problem-solving &amp; rapid prototyping sessions |
| **Workshops** | **${stats.workshops} Speakers** | Hands-on sessions across AI, full-stack, Web3 &amp; systems engineering |
| **Cohorts** | **${stats.cohorts} Active** | Peer-led engineering groups shipping real-world products |`;

const footerBlock = `<sub>Powered by <a href="https://www.nerdsroom.org"><b>nerdsroom.org</b></a> · ${stats.members} Builders · ${stats.totalEvents} Events · ${stats.regions} · Updated ${stats.lastUpdated}</sub>`;

readme = replaceBlock(readme, 'STATS_HERO', heroBlock);
readme = replaceBlock(readme, 'STATS_TABLE', tableBlock);
readme = replaceBlock(readme, 'STATS_FOOTER', footerBlock);
fs.writeFileSync(readmePath, readme, 'utf8');

// 2. Update llms.txt
const llmsPath = path.join(root, 'llms.txt');
let llms = fs.readFileSync(llmsPath, 'utf8');

const llmsStatsBlock = `- Community Size: ${stats.members} builders, students, and founders
- Events Hosted: ${stats.totalEvents} total (${stats.hackathons} hackathons, ${stats.buildathons} buildathons, ${stats.workshops} speaker workshops, ${stats.cohorts} active cohorts)
- Regions: ${stats.regions} (${stats.cities})
- Last Updated: ${stats.lastUpdated}`;

llms = replaceBlock(llms, 'STATS_LLMS', llmsStatsBlock);
fs.writeFileSync(llmsPath, llms, 'utf8');

console.log(`Synced stats (${stats.members} members, ${stats.totalEvents} events) into profile/README.md and llms.txt`);
