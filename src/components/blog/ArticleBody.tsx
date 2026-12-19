type Block =
  | { type: 'h2'; text: string }
  | { type: 'p'; text: string }
  | { type: 'ul'; items: string[] };

/**
 * Tiny, dependency-free renderer for the stored blog `body` string.
 * - lines starting with "## " become <h2>
 * - consecutive lines starting with "- " become a <ul> of <li>
 * - any other non-empty line becomes a <p>
 */
function parseBody(body: string): Block[] {
  const blocks: Block[] = [];
  let list: string[] | null = null;

  const flushList = () => {
    if (list && list.length > 0) blocks.push({ type: 'ul', items: list });
    list = null;
  };

  for (const raw of body.split(/\r?\n/)) {
    const line = raw.trim();

    if (!line) {
      flushList();
      continue;
    }

    if (line.startsWith('## ')) {
      flushList();
      const heading = line.slice(3).trim();
      if (heading) blocks.push({ type: 'h2', text: heading });
      continue;
    }

    if (line.startsWith('- ')) {
      const item = line.slice(2).trim();
      if (item) {
        if (!list) list = [];
        list.push(item);
      }
      continue;
    }

    flushList();
    blocks.push({ type: 'p', text: line });
  }

  flushList();
  return blocks;
}

export function ArticleBody({ body }: { body: string }) {
  const blocks = parseBody(body);

  return (
    <div className="text-[14px] leading-9 text-ink/80">
      {blocks.map((block, index) => {
        if (block.type === 'h2') {
          return (
            <h2 key={index} className="mt-9 mb-3 text-[19px] font-semibold leading-[1.7] text-ink first:mt-0">
              {block.text}
            </h2>
          );
        }

        if (block.type === 'ul') {
          return (
            <ul key={index} className="my-4 space-y-2.5">
              {block.items.map((item, itemIndex) => (
                <li key={itemIndex} className="flex gap-3 text-[14px] leading-9 text-ink/80">
                  <span aria-hidden className="mt-[15px] h-px w-3 shrink-0 bg-ink/40" />
                  <span>{item}</span>
                </li>
              ))}
            </ul>
          );
        }

        return (
          <p key={index} className="my-4 first:mt-0 last:mb-0">
            {block.text}
          </p>
        );
      })}
    </div>
  );
}

export default ArticleBody;
