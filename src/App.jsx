import { Editor } from './Editor.jsx'
import { Box } from './geometry.js';
import { Thumbnail } from './Thumbnail.jsx'

import Stack from '@mui/material/Stack';
import List from '@mui/material/List';
import ListSubheader from '@mui/material/ListSubheader';

import Divider from '@mui/material/Divider';
import Paper from '@mui/material/Paper';
import CropToolbar from './CropToolbar.jsx'
import LoadingScreen from './LoadingScreen';
import { useRef, useState, useEffect } from 'react';

import { createSegmenter } from './segmenter.js';

import { ViewTransformContext, SelectionContext, ReadyContext } from './Contexts';
import { Crop } from './crop.js';

import {useDropzone} from "react-dropzone";

import styles from './App.module.css';

const EDITOR_WIDTH=768;
const EDITOR_HEIGHT=768;

export default function App() {

    const debugCanvasRef = useRef();
    const [model, setModel] = useState();
    const [ready, setReady] = useState(false);

    const [sourceImg, setSourceImg] = useState();
    const [imgUrl, setImgUrl] = useState("");
    const [crops, setCrops] = useState([]);

    const [previewCrops, setPreviewCrops] = useState([]);

    const [selectedId, setSelectedId] = useState(-1);
    const [viewTransform, setViewTransform] = useState({x: 0, y: 0, scale: 1});

    const [addingCrop, setAddingCrop] = useState(false);

    const loadFiles = (files) => {
        (async () => {
            const file = files[0];
            console.log(`loading file ${file}`);
            setReady(false);

            const img = await window.createImageBitmap(file);
            setSourceImg(img);
            setImgUrl(URL.createObjectURL(file));
        })();
    };
    const {getRootProps, getInputProps} = useDropzone({ onDrop: loadFiles });
    const handleLoadFile = (e) => { loadFiles(e.target.files); };

    const updatePreviews = (c) => {
        const newCrops = c.map(c => new Crop(c.box, c.id, c.highlighted));
        newCrops.sort((a, b) => a.id - b.id);
        setPreviewCrops(newCrops);
    };

    useEffect(() => {
        (async () => {
            if (model) {
                const boxes = await model.predict(sourceImg, debugCanvasRef.current);
                const newCrops = boxes.map(b =>  new Crop(b));
                setCrops(newCrops);
                updatePreviews(newCrops);
                setReady(true);

                setViewTransform({
                    x: 0,
                    y: 0,
                    scale: EDITOR_WIDTH / sourceImg.width
                })
            }
        })();

    }, [sourceImg]);

    useEffect(() => {

        (async () => {
            console.log(`Loading model...`);
            const newModel = await createSegmenter();
            console.log(`warming up model...`);
            await newModel.predict(new Image(100, 100), debugCanvasRef.current);
            setModel(newModel);
            setReady(true);

        })();

    }, []);


    const handleTransform = (x, y, w, h, angle, id) => {
        setCrops(crops.map((c) => {
            if (c.id == id) {
                c.box.x = x;
                c.box.y = y;
                c.box.w = w;
                c.box.h = h;
                c.box.angle = angle;
            }
            return c;
        }));
    }

    const handleTransformAndPreview = (x, y, w, h, angle, id) => {
        const newCrops = crops.map((c) => {
            if (c.id == id) {
                c.box.x = x;
                c.box.y = y;
                c.box.w = w;
                c.box.h = h;
                c.box.angle = angle;
            }
            return c;
        });
        setCrops(newCrops);
        updatePreviews(newCrops);
    }

    const handleEndTransform = (id) => {
        updatePreviews(crops);
    }

    const handleMouseEnter = (id) => {
        setCrops(crops.map((b) => {
            if (b.id == id) {
                b.highlighted = true;
            }
            return b;
        }));
    }
    const handleMouseLeave = (id) => {
        setCrops(crops.map((b) => {
            if (b.id == id) {
                b.highlighted = false;
            }
            return b;
        }));
    }

    const selectCrop = (id) => {
        setSelectedId(id);

        // bump the crop to the top of the stack:
        const selectedIndex = crops.findIndex(b => b.id == id);
        if (selectedIndex == -1) return;

        const selectedCrop = crops[selectedIndex];
        const newCrops = crops;
        newCrops.splice(selectedIndex, 1);
        newCrops.push(selectedCrop);

        setCrops(newCrops);

    }

    const handleAddCrop = () => {
        setAddingCrop(true);
    }
    const handleNewCrop = (newCrop) => {
        setSelectedId(newCrop.id);
        const newCrops = [...crops, newCrop];

        setCrops(newCrops);
        updatePreviews(newCrops);
        setAddingCrop(false);
    }

    const handleDeleteCrop = (id) => {
        const newCrops = crops.filter((c) => c.id != id);
        setCrops(newCrops);
        updatePreviews(newCrops);
    }

    return <Paper elevation={3}>
        <div className={styles.header}>
        <h1>Photo Cropper</h1>
        <div>
        <a href="https://github.com/slackbeard/imgslice"><img src="GitHub_Invertocat_Black.png" width={16} height={16} style={{marginRight:"10px"}}/> Source code</a>
        </div>
        <div className={styles.instructions}>
            <h2>Upload</h2>
            <p>Upload a file and the app will try to automatically detect photos and crop them.</p>
            <h2>Adjust</h2>
            <p>Select a crop and and use the resize/rotate/move controls to adjust it as needed.</p>
            <h2>Add crops</h2>
            <p>Click the New Crop button to add create new crops as needed.</p>
            <h2>Download</h2>
            <p>Download cropped photos from the list on the right.</p>
        </div>
        </div>
      <CropToolbar
      onLoadFile={handleLoadFile}
      onNewCrop={handleAddCrop}
      onDeleteCrop={() => handleDeleteCrop(selectedId)}
      enabled={ready}
      selectedId={selectedId}
      />
      <Divider />

      <Stack direction="row" sx={{backgroundColor: "#f0f0f0"}}>
        <div style={{position: "relative"}} >
        <ViewTransformContext value={{viewTransform, setViewTransform}} >
            <SelectionContext value={{selectedId: selectedId, setSelectedId: selectCrop}} >
                <Editor
                    width={EDITOR_WIDTH}
                    height={EDITOR_HEIGHT}
                    imgUrl={imgUrl}
                    crops={crops}
                    onCropTransform={handleTransform}
                    onEndTransform={handleEndTransform}
                    onNewCrop={handleNewCrop}
                    addingCrop={addingCrop}
                    /> 
                    {!ready ? <div className={styles.loadingContainer}>
                            <div>
                            <LoadingScreen />
                            </div>
                            Loading...
                        </div> 
                    :(!imgUrl && <div {...getRootProps()} className={styles.loadingContainer} style={{cursor:"pointer"}}>
                        <input {...getInputProps()} />
                        <p>Drop files here or click to upload</p>
                    </div>)}
            </SelectionContext>
        </ViewTransformContext>
        </div>

        <Paper square elevation={3} sx={{width:"100%"}}>
           <List component="nav">
            <ListSubheader><b>Crops</b></ListSubheader>
            {previewCrops.map(c => 
                <Thumbnail
                    key={c.id}
                    crop={c}
                    sourceImg={sourceImg}
                    selected={selectedId == c.id}
                    onSelect={() => selectCrop(c.id)}
                    onHighlight={() => handleMouseEnter(c.id)}
                    onUnhighlight={() => handleMouseLeave(c.id)}
                    onDelete={(e) => { e.stopPropagation(); handleDeleteCrop(c.id);}}
                    onCropTransform={handleTransformAndPreview}
                    />
            )}
          </List>
        </Paper>
      </Stack>
      {/* <canvas ref={debugCanvasRef} width={320} height={480} style={{width: 320, height: 480, borderWidth: "1px", borderColor: "black", borderStyle: "solid" }} /> */}
    </Paper>
    
}