// Spots usernames that look machine-made, such as "ghdrgeFChQcMjGSJL".
// It only flags accounts for an administrator to review.
export const looksAutomated = ({ username = '', about, profilePicture, isAdmin }) => {
  if (isAdmin || about || profilePicture) return false;
  if (!/^[a-z]{10,}$/i.test(username)) return false;
  const caseChanges = username.split('').filter((letter, i) =>
    i > 0 && /[a-z]/.test(letter) !== /[a-z]/.test(username[i - 1])).length;
  const vowels = (username.match(/[aeiou]/gi) || []).length / username.length;
  const consonantRun = /[^aeiou]{4,}/i.test(username);
  return caseChanges >= 3 && (consonantRun || vowels < 0.3);
};
