import { useContext, useEffect, useState, useRef } from 'react';
import { Frame } from './Frame';
import { NewCropLayer } from './NewCropLayer';
import styles from './Editor.module.css';

import Paper from '@mui/material/Paper';

import { ViewTransformContext, CursorStateContext, SelectionContext, viewToWorld } from './Contexts';

import { handleDrag } from './drag';


export function Editor ({width, height, imgUrl, crops=[], onCropTransform, onEndTransform, onNewCrop, addingCrop=false }) {

    const paperRef = useRef();
    const [cursorIcon, setCursorIcon] = useState("");
    const [cursorAngle, setCursorAngle] = useState(0.0);

    const [cursorXY, setCursorXY] = useState({x: 0, y: 0});
    const {selectedId, setSelectedId} = useContext(SelectionContext);
    const {viewTransform, setViewTransform} = useContext(ViewTransformContext);


    useEffect(() => {
        if (paperRef.current) {
            paperRef.current.addEventListener('mousewheel', handleMouseWheel);
        }

        return () => {
            if (paperRef.current) {
                paperRef.current.removeEventListener('mousewheel', handleMouseWheel);
            }
        };
    });

    const handleViewPan = (e) => {
        if (!(e.buttons & (1 << 2))) {
            return;
        }
        e.preventDefault();

        const [sx, sy] = [e.nativeEvent.offsetX, e.nativeEvent.offsetY];
        const [startViewX, startViewY] = [viewTransform.x, viewTransform.y];
        const [startDragX, startDragY] = viewToWorld(sx, sy, viewTransform);

        handleDrag((mx, my) => {
            const [dragX, dragY] = viewToWorld(mx, my, viewTransform);
            const [deltaX, deltaY] = [dragX - startDragX, dragY - startDragY];

            setViewTransform({
                x: startViewX + deltaX,
                y: startViewY + deltaY,
                scale: viewTransform.scale
            });
            
        }, () => {}, 2);
    };

    const handleMouseDown = (e) => {
        if (e.nativeEvent.buttons & 1) {
           setSelectedId(-1);
        }
    }
    const handleMouseWheel = (e) => {
        e.preventDefault();

        const ZOOM_SPEED = .1 * viewTransform.scale;
        const deltaScale = e.deltaY > 0? -ZOOM_SPEED : ZOOM_SPEED;
        let newScale = viewTransform.scale + deltaScale;

        if (newScale <= .1) {
            newScale = .1;
        }
        const newX = e.offsetX / newScale - (e.offsetX / viewTransform.scale - viewTransform.x);
        const newY = e.offsetY / newScale - (e.offsetY / viewTransform.scale - viewTransform.y);
        setViewTransform({x: newX, y: newY, scale: newScale});
    };

    const handleMouseMove = (e) => {
        if (cursorIcon) setCursorXY({
            x: e.nativeEvent.offsetX,
            y: e.nativeEvent.offsetY,
        });
    }

    return <div className={styles.editor}>
    <CursorStateContext value={{
        cursorIcon,
        setCursorIcon,
        cursorAngle,
        setCursorAngle
        }}>
        <Paper
            ref={paperRef}
            elevation={3}
            sx={{margin: "10px"}}
            onMouseDown={handleViewPan}
            onMouseMove={handleMouseMove}
            onMouseUp={() => setCursorIcon("")}
            onMouseLeave={() => setCursorIcon("")}
            >
            <svg 
                viewBox={"0 0 " + width + " " + height}
                xmlns="http://www.w3.org/2000/svg" 
                style={{width:width, height:height, cursor: cursorIcon? "none": "auto" }}
                >

                <rect x={0} y={0} width="100%" height="100%" fill="#FFF" stroke="none" onMouseDown={handleMouseDown}/>
                <g transform={` scale(${viewTransform.scale}) translate(${viewTransform.x} ${viewTransform.y})`}>
                { (imgUrl) && <image href={imgUrl} style={{pointerEvents: "none"}}/> }
                </g>

                <ViewTransformContext value={{viewTransform, setViewTransform}} >
                        { crops.map(b => <Frame
                            key={b.id}
                            x={b.box.x}
                            y={b.box.y}
                            w={b.box.w}
                            h={b.box.h}
                            angle={b.box.angle}
                            selected={selectedId == b.id}
                            highlighted={b.highlighted}
                            onSelect={() => setSelectedId(b.id)}
                            onTransform={(newX, newY, newW, newH, newAngle) => onCropTransform(newX, newY, newW, newH, newAngle, b.id)}
                            onEndTransform={() => onEndTransform(b.id)}
                            />)}
                    {addingCrop && <NewCropLayer onNewCrop={onNewCrop}/>}
                </ViewTransformContext>
                {(cursorIcon) && <image
                    transform={`translate(${cursorXY.x}, ${cursorXY.y}) rotate(${cursorAngle}) translate(-12, -12)`}
                    href={cursorIcon}
                    style={{pointerEvents: "none"}}

                    /> }
            </svg>
        </Paper>
    </CursorStateContext>
    </div>
}