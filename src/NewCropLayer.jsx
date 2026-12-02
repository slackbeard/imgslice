import { Frame } from './Frame';
import { useContext, useState} from 'react';
import { Box } from './geometry';

import { handleDrag } from './drag';
import { viewToWorld, ViewTransformContext } from './Contexts';
import { Crop } from './crop.js';


export function NewCropLayer({onNewCrop}) {
    const [box, setBox] = useState();
    const {viewTransform} = useContext(ViewTransformContext);

    const handleAddCropMouseDown = (e) => {
        const [mx, my] = [e.nativeEvent.offsetX, e.nativeEvent.offsetY];
        const [startX, startY] = viewToWorld(mx, my, viewTransform);
        let [newW, newH] = [0, 0];
        let [newX, newY] = [0, 0];
        setBox(new Box(startX, startY, 0, 0, 0));

        handleDrag((mx, my) => {
            const [wx, wy] = viewToWorld(mx, my, viewTransform);
            newW = wx - startX;
            newH = wy - startY;
            [newX, newY] = [startX + newW/2, startY + newH/2];
            if (newW < 0) {
                newW = -newW;
            }
            if (newH < 0) {
                newH = -newH;
            }
            setBox(new Box(newX, newY, newW, newH, 0));
        },
        () => {
            onNewCrop && onNewCrop(new Crop(new Box(newX, newY, newW, newH, 0)));
        });
    }
    
    return <>
        <rect x={0} y={0} width="100%" height="100%" fill="#F0F0F040" onMouseDown={handleAddCropMouseDown} />
        {box && <Frame 
            x={box.x}
            y={box.y}
            w={box.w}
            h={box.h}
            angle={box.angle}
            selected={true}
            highlighted={true}
            />
        }
    </>;
}