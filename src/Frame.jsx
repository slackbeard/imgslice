import { useState, useEffect, useContext } from 'react';
import styles from './Frame.module.css';
import { ViewTransformContext, CursorStateContext, viewToWorld, worldToView } from './Contexts';
import { handleDrag } from './drag';

const MOVING_ICON = "./cursors/moving.svg";
const ROTATING_ICON = "./cursors/rotating.svg";
const RESIZING_ICON = "./cursors/resizing.svg";

export function CornerHandle({x, y, r=5, angle=0, onMouseDown}) {
    return <>
    <g transform={`translate(${x} ${y})`} className={styles.control}>
        <marker
        id="arrow"
        viewBox="0 -15 15 30"
        markerUnits="strokeWidth"
        markerWidth={4}
        markerHeight={4}
        fill="none"
        refX={6}
        refY={0}
        orient="auto-start-reverse">
            <path d="M 0 10 L 10 0 L 0 -10" strokeWidth={6} />
        </marker>

        <marker
        id="arrow-hover"
        stroke="#e4c05d"
        viewBox="0 -15 15 30"
        markerUnits="strokeWidth"
        markerWidth={4}
        markerHeight={4}
        fill="none"
        refX={6}
        refY={0}
        orient="auto-start-reverse">
            <path d="M 0 10 L 10 0 L 0 -10" strokeWidth={6} />
        </marker>

        <path
            className={`${styles.control} ${styles.corner}`}
            transform={`rotate(${angle})`}
            d={`
            M ${-r} ${0} A ${r} ${r} 0 0 0 ${0} ${r}
            `}
            fill="none"
            strokeWidth={6}
            markerEnd="url(#arrow)"
            markerStart="url(#arrow)"
            onMouseDown={onMouseDown}
            />

    </g>
    </>
}

export function Frame ({x, y, w, h, angle=0, selected, highlighted, onSelect, onTransform, onEndTransform}) {

    const {viewTransform} = useContext(ViewTransformContext);
    const { setCursorAngle, setCursorIcon } = useContext(CursorStateContext);
    const [isDragging, setIsDragging] = useState(false);

    const [hoverCursor, setHoverCursor] = useState();
    const [dragCursor, setDragCursor] = useState();

    useEffect(() => {
        if (isDragging) {
            setCursorIcon(dragCursor);
        } else {
            setCursorIcon(hoverCursor);
        }
    });

    const makeDragHandler = (onDragStart, button=0) => {
        return (e) => {
            if (!(e.buttons & (1 << button))) {
                return;
            }
            setIsDragging(true);
            onDragStart(e.nativeEvent.offsetX, e.nativeEvent.offsetY, (onDragMove, onDragEnd) => {
                handleDrag(onDragMove,
                (mx, my) => {
                    setIsDragging(false);
                    onEndTransform && onEndTransform();
                    onDragEnd(mx, my);
                });
            });
        }
    }

    const makeResizeHandler = (resizeHandler) => {
        return makeDragHandler((sx, sy, onDrag) => {
            setDragCursor(RESIZING_ICON);
            const [worldX, worldY] = viewToWorld(sx, sy, viewTransform);
            const [startX, startY] = [x, y];
            const [localX, localY] = [worldX - x, worldY - y];
            const [startW, startH] = [w, h];

            const cosa = Math.cos(angle * Math.PI / 180.0);
            const sina = Math.sin(angle * Math.PI / 180.0);

            const startU = localX * cosa + localY * sina;
            const startV = localX * sina - localY * cosa;
            onDrag((mx, my) => {
                const [dragX, dragY] = viewToWorld(mx, my, viewTransform);
                const [localX, localY] = [dragX - startX, dragY - startY];

                const dragU = localX * cosa + localY * sina;
                const dragV = localX * sina - localY * cosa;

                const newW = (startU > 0)? Math.max(dragU + (startW / 2), 0): Math.min(dragU - (startW / 2), 0);
                const newH = (startV > 0)? Math.max(dragV + (startH / 2), 0): Math.min(dragV - (startH / 2), 0);

                const midX = ((startU > 0)? (newW - w): (newW + w)) / 2.0;
                const midY = ((startV > 0)? (newH - h): (newH + h)) / 2.0;

                resizeHandler(Math.abs(newW), Math.abs(newH), midX * cosa, midX * sina, midY * sina, -midY * cosa);

            },
            () => {
                setDragCursor(null);
            });
        });
    };

    const handleCornerResize = makeResizeHandler((newW, newH, ux, uy, vx, vy) => {
        const newX = x + ux + vx;
        const newY = y + uy + vy;
        onTransform(newX, newY, newW, newH, angle);
    });

    const handleHeightResize = makeResizeHandler((newW, newH, ux, uy, vx, vy) => {
        const newX = x + vx;
        const newY = y + vy;
        onTransform(newX, newY, w, newH, angle);
    });

    const handleWidthResize = makeResizeHandler((newW, newH, ux, uy, vx, vy) => {
        const newX = x + ux;
        const newY = y + uy;
        onTransform(newX, newY, newW, h, angle);
    });


    const handleRotateAroundPivot = (pivotX, pivotY) => {
        return makeDragHandler((sx, sy, onDrag) => {
            setDragCursor(ROTATING_ICON);
            setCursorAngle(angle);
            
            const [startX, startY] = viewToWorld(sx, sy, viewTransform);
            const rads = angle * Math.PI / 180;
            const cornerX = pivotX * Math.cos(rads) - pivotY * Math.sin(rads) + x;
            const cornerY = pivotY * Math.cos(rads) + pivotX * Math.sin(rads) + y;

            const [deltaX, deltaY] = [startX - cornerX, startY - cornerY];

            const cornerlen = Math.sqrt(deltaX * deltaX + deltaY * deltaY);

            // unit vector from center to corner:
            const ux = deltaX / cornerlen;
            const uy = deltaY / cornerlen;

            const angleAtDragStart = angle;

            onDrag((mx, my) => {
                const [dragX, dragY] = viewToWorld(mx, my, viewTransform);

                const [dx, dy] = [dragX - cornerX , dragY - cornerY];

                const opp = -dx * uy + dy * ux;
                const adj = dx * ux + dy * uy;
                const diffAngle = Math.atan2(opp, adj);
                const newAngle = angleAtDragStart + (diffAngle * 180 / Math.PI);
                setCursorAngle(newAngle);

                const [xToPivot, yToPivot] = [x - cornerX, y - cornerY];
                const diffX = xToPivot * Math.cos(diffAngle) - yToPivot * Math.sin(diffAngle);
                const diffY = yToPivot * Math.cos(diffAngle) + xToPivot * Math.sin(diffAngle);
                onTransform(cornerX + diffX, cornerY + diffY, w, h, newAngle);

            },
            () => {
                setDragCursor(null);
            });
        });
    };

    const handleMove = makeDragHandler((sx, sy, onDrag) => {
        setDragCursor(MOVING_ICON);
        setCursorAngle(0.0);
        const [startX, startY] = viewToWorld(sx, sy, viewTransform);

        onDrag((mx, my) => {
            const [dragX, dragY] = viewToWorld(mx, my, viewTransform);
            const deltaX = dragX - startX;
            const deltaY = dragY - startY;

            onTransform(x + deltaX, y + deltaY, w, h, angle);
        },
        () => {
            setDragCursor(null);
        });
    });

    const handleMouseDown = (e) => {
        handleMove(e);
        onSelect(e);
    }
    const [centerX, centerY] = worldToView(x, y, viewTransform);
    const viewW = w * viewTransform.scale;
    const viewH = h * viewTransform.scale;

    return <>
    <g className={`${styles.frame} ${selected? styles.selected:''} ${highlighted?styles.highlighted:''}`}
       transform={`rotate(${angle} ${centerX} ${centerY}) translate(${centerX} ${centerY})`}
       >
        <rect
            x={-viewW/2}
            y={-viewH/2}
            width={viewW}
            height={viewH}
            onMouseEnter={() => {
                setHoverCursor(MOVING_ICON);
                setCursorAngle(0.0);
            }}
            onMouseLeave={() => setHoverCursor(null)}
            onMouseDown={handleMouseDown}
            /> 
        { selected && <>

            <g onMouseEnter={() => {
                setHoverCursor(ROTATING_ICON);
                setCursorAngle(angle);
            }}
            onMouseLeave={() => {
                setHoverCursor(null);
            }}>
                <CornerHandle x={-viewW/2} y={viewH/2} r="20" angle={0} onMouseDown={handleRotateAroundPivot(w/2,-h/2)}/>
                <CornerHandle x={-viewW/2} y={-viewH/2} r="20" angle={90} onMouseDown={handleRotateAroundPivot(w/2,h/2)}/>
                <CornerHandle x={viewW/2} y={-viewH/2} r="20" angle={180} onMouseDown={handleRotateAroundPivot(-w/2,h/2)}/>
                <CornerHandle x={viewW/2} y={viewH/2} r="20" angle={270} onMouseDown={handleRotateAroundPivot(-w/2,-h/2)}/>
            </g>

            <g 
            onMouseEnter={() => {
                setHoverCursor(RESIZING_ICON);
                setCursorAngle(angle);
            }} 
            onMouseLeave={() => {
                setHoverCursor(null);
            }}>
                <g className={styles.frame} onMouseDown={handleHeightResize} onMouseEnter={() => setCursorAngle(angle + 90)}>
                    <path className={styles.control} d={`M ${-viewW/2 + viewW/4}, ${-viewH/2} l ${viewW/2},0`}/>
                    <path className={styles.control} d={`M ${-viewW/2 + viewW/4}, ${viewH/2} l ${viewW/2},0`}/>
                </g>
                <g className={styles.frame} onMouseDown={handleWidthResize} onMouseEnter={() => setCursorAngle(angle)}>
                    <path className={styles.control} d={`M ${-viewW/2}, ${-viewH/2 + viewH/4} l 0,${viewH/2}`}/>
                    <path className={styles.control} d={`M ${viewW/2}, ${-viewH/2 + viewH/4} l 0,${viewH/2}`}/>
                </g>

                <g strokeWidth="6px" onMouseDown={handleCornerResize}>
                    <g onMouseEnter={() => setCursorAngle(angle + 45)}>
                        <path className={styles.control} d={`M ${-viewW/2}, ${-viewH/2 + 15} l 0,-15 l 15,0`}/>
                        <path className={styles.control} d={`M ${viewW/2}, ${viewH/2 - 15} l 0,15 l -15,0`}/>
                    </g>
                    <g onMouseEnter={() => setCursorAngle(angle - 45)}>
                        <path className={styles.control} d={`M ${viewW/2}, ${-viewH/2 + 15} l 0,-15 l -15,0`}/>
                        <path className={styles.control} d={`M ${-viewW/2}, ${viewH/2 - 15} l 0,15 l 15,0`}/>
                    </g>
                </g>
            </g>
            <circle
                cx={0}
                cy={0}
                r={30}
                className={styles.control}
                stroke="#999"
                strokeWidth="8px"
                fill="none"
                pathLength={12}
                strokeDashoffset={1}
                strokeDasharray="2 1 2 1 2 1 2 1"
                onMouseDown={handleRotateAroundPivot(0,0)}
                onMouseEnter={() => {
                    setHoverCursor(ROTATING_ICON);
                    setCursorAngle(angle);
                }}
                onMouseLeave={() => setHoverCursor(null)}
                />
        </>}

    </g>
    </>;
}