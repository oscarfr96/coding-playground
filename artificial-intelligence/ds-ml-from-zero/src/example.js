// A preset replaces a single marked expression in the editable example.
export function example(caption, template, label, values) {
  if (!values) return {caption, code: template}
  const options = values.map(value => {
    const [title, literal] = Array.isArray(value) ? value : [value, value]
    return {title, code: template.replace('«valor»', () => literal)}
  })
  return {caption, code: options[0].code, choice: {label, options}}
}
