import { useState } from "react";
import { OCEANS } from "@shared/oceans";
import { saveSettings, useSettings } from "../lib/settings";

export default function SettingsSheet({ onClose }: { onClose: () => void }) {
  const s = useSettings();
  const [pirate, setPirate] = useState(s.pirate);
  const [ocean, setOcean] = useState(s.ocean);
  return (
    <div className="sheet-backdrop" onClick={onClose}>
      <div className="sheet" onClick={(e) => e.stopPropagation()} role="dialog" aria-label="Settings">
        <div className="sheet-head">
          <span className="gear-small" />
          <h2>Captain's Quarters</h2>
        </div>
        <form
          onSubmit={(e) => {
            e.preventDefault();
            saveSettings({ pirate: pirate.trim() || s.pirate, ocean });
            onClose();
          }}
        >
          <label>
            Your pirate
            <input className="doodle-input" value={pirate} onChange={(e) => setPirate(e.target.value)} />
          </label>
          <label>
            Ocean
            <select className="doodle-input" value={ocean} onChange={(e) => setOcean(e.target.value)}>
              {OCEANS.map((o) => (
                <option key={o.key} value={o.key}>{o.name}</option>
              ))}
            </select>
          </label>
          <div className="sheet-actions">
            <button type="button" className="doodle-button quiet" onClick={onClose}>Cancel</button>
            <button className="doodle-button">Save</button>
          </div>
        </form>
        <p className="credits">
          Puzzle Pirates and its in-game pictures belong to Grey Havens. Game pictures come from{" "}
          <a href="https://yppedia.puzzlepirates.com/" target="_blank" rel="noreferrer">YPPedia</a>. Market data from{" "}
          <a href="https://yarrg.chiark.net/" target="_blank" rel="noreferrer">Yarrg</a>. Trophy images and doubloon rates
          courtesy of <a href="https://mantid.org/" target="_blank" rel="noreferrer">Mantid</a>, who helped build the first
          PirateLink.
          <br />
          PirateLink is free, has no ads and makes no money. Made by Mikassa of the Emerald Ocean.
        </p>
      </div>
    </div>
  );
}
