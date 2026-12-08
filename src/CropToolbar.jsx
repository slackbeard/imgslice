import Toolbar from '@mui/material/Toolbar';
import Tooltip from '@mui/material/Tooltip';
import Button from '@mui/material/Button';
import IconButton from '@mui/material/IconButton';
import CropIcon from '@mui/icons-material/Crop';
import CloudUploadIcon from '@mui/icons-material/CloudUpload';
import RemoveCircleIcon from '@mui/icons-material/RemoveCircle';
import { styled } from '@mui/material/styles';

const VisuallyHiddenInput = styled('input')({
  clipPath: 'inset(50%)',
  height: '100%',
  overflow: 'hidden',
  position: 'absolute',
  bottom: 0,
  left: 0,
  whiteSpace: 'nowrap',
  width: '100%',
});

export default function CropToolbar({onLoadFile, onNewCrop, onDeleteCrop, enabled, selectedId}) {

    return <Toolbar>
        <Tooltip title="Upload file">
            <IconButton component="label" color="primary" aria-label="Upload file">
                <CloudUploadIcon />
                <VisuallyHiddenInput type="file" onChange={onLoadFile} />
            </IconButton>
        </Tooltip>

        <Tooltip title="New crop">
            <IconButton disabled={!enabled} color="primary" aria-label="New crop" onClick={onNewCrop}>
                <CropIcon />
            </IconButton>
        </Tooltip>

        <Tooltip title="Remove crop">
            <IconButton disabled={!enabled || (selectedId < 0)} aria-label="open" color="primary" onClick={onDeleteCrop}>
                <RemoveCircleIcon />
            </IconButton>
        </Tooltip>
        </Toolbar>
}