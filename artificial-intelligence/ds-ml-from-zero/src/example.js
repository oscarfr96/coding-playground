export const distributionSample = [60, 65, 70, 75, 80, 85, 90, 100, 110]
export const distributionBins = [60, 90, 120, 150, 180, 210, 240, 270]

// A preset replaces a single marked expression in the editable example.
export function example(caption, template, label, values) {
  if (!values) return {caption, code: template}
  const options = values.map(value => {
    const [title, literal] = Array.isArray(value) ? value : [value, value]
    return {title, code: template.replace('«valor»', () => literal)}
  })
  return {caption, code: options[0].code, choice: {label, options}}
}
