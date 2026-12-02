import ListItemButton from '@mui/material/ListItemButton';
import IconButton from '@mui/material/IconButton';
import Tooltip from '@mui/material/Tooltip';
import FileDownloadIcon from '@mui/icons-material/FileDownload';
import RemoveCircleIcon from '@mui/icons-material/RemoveCircle';
import RotateRightIcon from '@mui/icons-material/RotateRight';
import RotateLeftIcon from '@mui/icons-material/RotateLeft';
import { useEffect, useState } from 'react';

export function Thumbnail({crop, sourceImg, width=120, height=80, selected, onSelect, onHighlight, onUnhighlight, onDelete, onCropTransform}) {
    const [previewImg, setPreviewImg] = useState();

    useEffect(() => {
        (async () => {
            if (!sourceImg) return;
            
            const offscreenCanvas = new OffscreenCanvas(crop.box.w, crop.box.h);
            const ctx = offscreenCanvas.getContext('2d');

            ctx.fillStyle = "#FFF";
            ctx.fillRect(0, 0, crop.box.w, crop.box.h);

            ctx.resetTransform();
            ctx.translate(crop.box.x, crop.box.y);
            ctx.rotate(crop.box.angle * (Math.PI / 180));
            ctx.translate(-crop.box.w/2.0, -crop.box.h/2.0);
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
                <a download="image" href={previewImg} >
                <IconButton color="primary" aria-label="Download image">
                    <FileDownloadIcon />
                </IconButton>
                </a>
            </Tooltip>
            <Tooltip title="Remove">
              <IconButton aria-label="Remove" color="primary" onClick={onDelete}>
                  <RemoveCircleIcon />
              </IconButton>
            </Tooltip>
            <Tooltip title="Rotate counter-clockwise">
              <IconButton aria-label="rotate counter-clockwise" color="primary"
              onClick={() => {
                onCropTransform(crop.box.x, crop.box.y, crop.box.h, crop.box.w, crop.box.angle + 90, crop.id);
                }}>
                  <RotateLeftIcon />
              </IconButton>
            </Tooltip>
            <Tooltip title="Rotate clockwise">
              <IconButton aria-label="rotate clockwise" color="primary"
              onClick={() => {
                onCropTransform(crop.box.x, crop.box.y, crop.box.h, crop.box.w, crop.box.angle - 90, crop.id);
                }}>
                  <RotateRightIcon />
              </IconButton>
            </Tooltip>
          </ListItemButton>
}