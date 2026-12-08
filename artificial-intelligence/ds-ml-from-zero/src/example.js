export const distributionSample = [60, 65, 70, 75, 80, 85, 90, 100, 110]
export const distributionBins = [60, 90, 120, 150, 180, 210, 240, 270]

// A preset replaces a single marked expression in the editable example.
export function example(caption, template, explanationOrLabel, variants) {
  if (!variants) return {caption, code: template, explanation: explanationOrLabel}
  const options = variants.map(([title, ...details]) => {
    const literal = details.length === 2 ? details[0] : title
    return {title, code: template.replace('«valor»', () => literal), explanation: details.at(-1)}
  })
  return {caption, code: options[0].code, choice: {label: explanationOrLabel, options}}
}
