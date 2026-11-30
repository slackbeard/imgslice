export function handleDrag(onDragMove, onDragEnd, button=0) {
    const dragEndHandler = (e) => {
        if (e.buttons & (1 << button)) {
            return;
        }
        e.preventDefault();
        window.removeEventListener('mousemove', dragHandler);
        window.removeEventListener('mouseup', dragEndHandler);
        window.removeEventListener('mouseleave', dragEndHandler);
        if (onDragEnd) onDragEnd(e.offsetX, e.offsetY);
    }
    const dragHandler = (e) => {
        if (!(e.buttons & (1 << button))) {
            return;
        }
        e.preventDefault();
        if (onDragMove) onDragMove(e.offsetX, e.offsetY);
    }
    window.addEventListener('mousemove', dragHandler);
    window.addEventListener('mouseup', dragEndHandler);
    window.addEventListener('mouseleave', dragEndHandler);
}
