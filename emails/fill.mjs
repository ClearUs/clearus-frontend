const escape = (value) => String(value).replace(/[&<>"']/g, (character) => `&#${character.charCodeAt(0)};`);

const read = (data, name) => name.split('.').reduce((value, key) => value?.[key], data);

function test(condition, data) {
  const [, not, name, , expected] = condition.match(/^(not )?([\w.]+)( == (.+))?$/);
  const value = read(data, name);
  const result = expected === undefined ? Boolean(value) : value === JSON.parse(expected);
  return not ? !result : result;
}

/**
 * Fills a template for the previews. Handles only what these emails use:
 * {{ value }}, {% if %} / {% elif %} / {% else %} and {% for %}.
 */
export function fill(template, data) {
  const parts = template.split(/(\{%.*?%\}|\{\{.*?\}\})/s);
  let position = 0;

  // Reads up to the tag that closes the current block, and returns that tag.
  function block(scope, output) {
    while (position < parts.length) {
      const part = parts[position++];
      if (part.startsWith('{{')) {
        const name = part.slice(2, -2).trim();
        const value = read(scope, name);
        if (value === undefined) throw new Error(`Missing sample value: ${name}`);
        output?.push(escape(value));
      } else if (part.startsWith('{%')) {
        const tag = part.slice(2, -2).trim();
        if (tag.startsWith('if ')) choose(tag.slice(3), scope, output);
        else if (tag.startsWith('for ')) repeat(tag, scope, output);
        else return tag;
      } else output?.push(part);
    }
  }

  function choose(condition, scope, output) {
    let done = false;
    let tag = `elif ${condition}`;
    while (tag !== 'endif') {
      const use = !done && (tag === 'else' || test(tag.slice(5), scope));
      done ||= use;
      tag = block(use ? scope : new Proxy({}, { get: () => '' }), use ? output : null);
    }
  }

  function repeat(tag, scope, output) {
    const [, item, list] = tag.match(/^for (\w+) in ([\w.]+)$/);
    const start = position;
    for (const value of output ? read(scope, list) : ['']) {
      position = start;
      block({ ...scope, [item]: value }, output);
    }
  }

  const output = [];
  block(data, output);
  return output.join('');
}
