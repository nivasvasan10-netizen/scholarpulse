import type { SavedStudyGuide } from '../types/study';

export function studyGuideToMarkdown(guide: SavedStudyGuide): string {
  const lines: string[] = [];

  lines.push(`# ${guide.title}`);
  lines.push('');
  lines.push(
    `*Subject:* ${guide.subject} · *Depth:* ${capitalize(guide.depth)} · *Words:* ${guide.wordCount.toLocaleString()} · *Saved:* ${new Date(guide.updatedAt).toLocaleDateString()}`,
  );
  lines.push('');

  if (guide.content.coreThesis) {
    lines.push('## Core Thesis');
    lines.push('');
    lines.push(`> ${guide.content.coreThesis}`);
    lines.push('');
  }

  if (guide.content.executiveSummary) {
    lines.push('## Executive Summary');
    lines.push('');
    lines.push(guide.content.executiveSummary);
    lines.push('');
  }

  if (guide.content.keyTakeaways.length > 0) {
    lines.push('## Key Takeaways');
    lines.push('');
    for (const point of guide.content.keyTakeaways) {
      lines.push(`- ${point}`);
    }
    lines.push('');
  }

  if (guide.content.keyTerms.length > 0) {
    lines.push('## Key Terms & Definitions');
    lines.push('');
    lines.push('| Term | Definition | Context |');
    lines.push('| --- | --- | --- |');
    for (const item of guide.content.keyTerms) {
      lines.push(
        `| **${escapePipe(item.term)}** | ${escapePipe(item.definition)} | ${escapePipe(item.context || '—')} |`,
      );
    }
    lines.push('');
  }

  if (guide.content.topics.length > 0) {
    lines.push('## Organized by Topic');
    lines.push('');
    guide.content.topics.forEach((topic, index) => {
      lines.push(`### ${index + 1}. ${topic.heading}`);
      lines.push('');
      if (topic.summary) {
        lines.push(topic.summary);
        lines.push('');
      }
      for (const bullet of topic.bullets) {
        lines.push(`- ${bullet}`);
      }
      if (topic.takeaway) {
        lines.push('');
        lines.push(`**Takeaway:** ${topic.takeaway}`);
      }
      lines.push('');
    });
  }

  if (guide.content.flashcards.length > 0) {
    lines.push('## Revision Flashcards');
    lines.push('');
    guide.content.flashcards.forEach((card, index) => {
      const mastery = guide.masteryMap[card.id];
      const status =
        mastery === 'mastered'
          ? 'Mastered'
          : mastery === 'review'
            ? 'Needs Review'
            : 'Unseen';
      lines.push(`**${index + 1}. ${card.question}** *(${card.topic} · ${card.difficulty} · ${status})*`);
      lines.push(`- Answer: ${card.answer}`);
      lines.push('');
    });
  }

  if (guide.content.quizQuestions.length > 0) {
    lines.push('## Revision Quiz Questions');
    lines.push('');
    guide.content.quizQuestions.forEach((q, index) => {
      lines.push(`**Q${index + 1}. ${q.question}**`);
      if (q.hint) lines.push(`- *Hint:* ${q.hint}`);
      lines.push(`- *Model Answer:* ${q.modelAnswer}`);
      lines.push('');
    });
  }

  return lines.join('\n').trim() + '\n';
}

export function slugifyFilename(title: string): string {
  const cleaned = title
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-+|-+$/g, '')
    .slice(0, 60);
  return `${cleaned || 'study-guide'}.md`;
}

export function downloadMarkdownFile(guide: SavedStudyGuide): void {
  const md = studyGuideToMarkdown(guide);
  const blob = new Blob([md], { type: 'text/markdown;charset=utf-8' });
  const url = URL.createObjectURL(blob);
  const anchor = document.createElement('a');
  anchor.href = url;
  anchor.download = slugifyFilename(guide.title);
  document.body.appendChild(anchor);
  anchor.click();
  document.body.removeChild(anchor);
  URL.revokeObjectURL(url);
}

function escapePipe(text: string): string {
  return text.replace(/\|/g, '\\|').replace(/\n+/g, ' ');
}

function capitalize(word: string): string {
  return word.charAt(0).toUpperCase() + word.slice(1);
}
