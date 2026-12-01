import ListItemButton from '@mui/material/ListItemButton';
import IconButton from '@mui/material/IconButton';
import Tooltip from '@mui/material/Tooltip';
import FileDownloadIcon from '@mui/icons-material/FileDownload';
import RemoveCircleIcon from '@mui/icons-material/RemoveCircle';
import { useEffect, useState } from 'react';

export function Thumbnail({crop, sourceImg, width=120, height=80, selected, onSelect, onHighlight, onUnhighlight, onDelete}) {
    const [previewImg, setPreviewImg] = useState();

    useEffect(() => {
        (async () => {
            if (!sourceImg) return;
            
            const maxH = height;
            const maxW = crop.box.w * (maxH / crop.box.h);

            const offscreenCanvas = new OffscreenCanvas(Math.floor(maxW), Math.floor(maxH));
            const ctx = offscreenCanvas.getContext('2d');

            ctx.fillStyle = "#FFF";
            ctx.fillRect(0, 0, maxW, maxH);

            const scale = 1.0 / (maxH / crop.box.h);
            ctx.resetTransform();
            ctx.translate(crop.box.x, crop.box.y);
            ctx.rotate(crop.box.angle * (Math.PI / 180));
            ctx.translate(-crop.box.w/2.0, -crop.box.h/2.0);
            ctx.scale(scale, scale);
            const matrix = ctx.getTransform();
            matrix.invertSelf();
            ctx.setTransform(matrix);

            ctx.drawImage(sourceImg, 0, 0);

            const img = await offscreenCanvas.convertToBlob();
            setPreviewImg(URL.createObjectURL(img));

        })();
    }, [crop, sourceImg]);
    
    return <ListItemButton
                disableRipple
                selected={selected}
                onClick={onSelect}
                divider={true}
                onMouseEnter={onHighlight}
                onMouseLeave={onUnhighlight}
                >
            <div style={{width: "120px", height: "80px"}}>
                <img src={previewImg} style={{width: "100%", height: "100%", objectFit: "contain"}} />
            </div>
            <Tooltip title="Download image">
                <IconButton color="primary" aria-label="Download image">
                    <FileDownloadIcon />
                </IconButton>
            </Tooltip>
            <Tooltip title="Remove">
              <IconButton aria-label="Remove" color="primary" onClick={onDelete}>
                  <RemoveCircleIcon />
              </IconButton>
            </Tooltip>
          </ListItemButton>
}