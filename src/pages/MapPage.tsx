import { LuClock3, LuMapPin, LuRadioTower, LuTruck } from "react-icons/lu";
import MainLayout from "../layouts/MainLayout";
import "./MapPage.css";

export default function MapPage() {
  return (
    <MainLayout>
      <div className="page-heading">
        <div>
          <h2>Live Map</h2>
          <span>Monitor fleet positions, response times, and incident hotspots.</span>
        </div>
        <div className="page-heading-actions">
          <button className="button button-secondary" type="button">Replay last 30 min</button>
          <button className="button button-primary" type="button">Share tracking link</button>
        </div>
      </div>

      <section className="map-shell">
        <div className="map-frame">
          <div className="map-overlay">
            COMING SOON
            <span>Live telematics map integration under construction</span>
          </div>
        </div>

        <div className="map-legend">
          <span className="badge"><LuRadioTower aria-hidden /> Live dispatch</span>
          <span className="badge"><LuTruck aria-hidden /> 9 trucks online</span>
          <span className="badge"><LuClock3 aria-hidden /> Avg ETA 18 min</span>
          <span className="badge"><LuMapPin aria-hidden /> 3 pending pickups</span>
        </div>
      </section>
    </MainLayout>
  );
}
