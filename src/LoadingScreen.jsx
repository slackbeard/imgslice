export default function LoadingScreen({width=100, height=100}) {
    return <>
    <svg 
        viewBox={`${-width/2} ${-height/2} ${width} ${height}`}
        xmlns="http://www.w3.org/2000/svg"
        style={{width: `${width}px`, height: `${height}px`}}>
        
        <mask id="hole" mask-type="luminance" x={-20} y={-20} width={width+40} height={height+40} >
            <rect x={-width/2 - 20} y={-height/2 - 20} width={width + 40} height={height + 40} fill="#fff" />
            <g transform="rotate(180)">
            <circle cx={15} cy={0} r={width/2 + 2} fill="#000">
            <animateTransform 
                attributeName="transform"
                attributeType="XML"
                type="rotate"
                from="0"
                to="360"
                dur="1.5s"
                repeatCount="indefinite"
            />
            </circle>
            </g>
        </mask>
        <circle cx={0} cy={0} r={width/2-10} stroke="#80808080" fill="none" strokeWidth={20} mask="url(#hole)" strokeDasharray="1 1 1 1 1 1" pathLength={18} />

        </svg>
    </>
}