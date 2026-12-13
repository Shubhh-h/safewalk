export default function Sidebar(){
 return <aside className="glass-panel map-sidebar trip-guide">
 <h3>Local conditions</h3>
 <p>Select a map point to inspect nearby services and street conditions.</p>
 <h4>Score factors</h4>
 <p>Police stations and hospitals within 1.8 km add points. Distances are straight-line estimates.</p>
 <p>Major roads within 600 m lower the score for potential traffic exposure. This is not live traffic data.</p>
 <p>Mapped lighting within 65 m matters at twilight and night. Unknown lighting has no effect.</p>
 <small>Red marks scores below 60. A dash means no feature was mapped within range. Prototype estimates cannot predict crime.</small>
 </aside>
}