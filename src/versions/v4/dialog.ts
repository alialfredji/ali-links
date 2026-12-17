/** Close a <dialog> after its leaving animation, so nothing just disappears. */
export function closeDialog(dialog: HTMLDialogElement): void {
  if (!dialog.open || dialog.hasAttribute('data-closing')) return;
  const still = matchMedia('(prefers-reduced-motion: reduce)').matches;
  if (still) {
    dialog.close();
    return;
  }
  dialog.setAttribute('data-closing', '');
  const done = () => {
    dialog.removeAttribute('data-closing');
    dialog.style.removeProperty('translate');
    if (dialog.open) dialog.close();
  };
  dialog.addEventListener('animationend', done, { once: true });
  // Safety net when the animation never runs.
  window.setTimeout(done, 400);
}

/** A click on the backdrop lands on the dialog element itself. */
export function closeOnBackdrop(dialog: HTMLDialogElement): void {
  let downOnBackdrop = false;
  dialog.addEventListener('pointerdown', (event) => {
    downOnBackdrop = event.target === dialog;
  });
  dialog.addEventListener('click', (event) => {
    if (event.target === dialog && downOnBackdrop) closeDialog(dialog);
  });
}
