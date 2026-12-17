function SplitTextChars({ text, className = 'reveal-char' }) {
  return text.split('').map((char, index) => (
    <span key={`${index}-${char}`} className={className} aria-hidden="true">
      {char === ' ' ? '\u00A0' : char}
    </span>
  ));
}

export default SplitTextChars;
