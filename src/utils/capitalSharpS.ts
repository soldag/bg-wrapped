/** CSS uppercase turns "ß" into "SS"; German uses "ẞ", which CSS can't produce. */
export function installCapitalSharpS(root: Node): () => void {
  const fix = (node: Node) => {
    if (node.nodeType !== Node.TEXT_NODE || !node.nodeValue?.includes("ß")) {
      return;
    }

    const parent = node.parentElement;
    if (parent && getComputedStyle(parent).textTransform === "uppercase") {
      node.nodeValue = node.nodeValue.replaceAll("ß", "ẞ");
    }
  };

  const fixTree = (node: Node) => {
    if (node.nodeType === Node.TEXT_NODE) {
      fix(node);
      return;
    }

    const walker = document.createTreeWalker(node, NodeFilter.SHOW_TEXT);
    for (let text = walker.nextNode(); text; text = walker.nextNode()) {
      fix(text);
    }
  };

  fixTree(root);
  const observer = new MutationObserver((mutations) => {
    for (const mutation of mutations) {
      if (mutation.type === "characterData") {
        fix(mutation.target);
      } else {
        mutation.addedNodes.forEach(fixTree);
      }
    }
  });
  observer.observe(root, {
    subtree: true,
    childList: true,
    characterData: true,
  });
  return () => observer.disconnect();
}
