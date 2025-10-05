import { LuArrowUpRight } from "react-icons/lu";
import MainLayout from "../layouts/MainLayout";
import { useData } from "../context/DataContext";
import "./SettingsPage.css";

export default function SettingsPage() {
  const { settingsLinks } = useData();

  return (
    <MainLayout>
      <div className="page-heading">
        <div>
          <h2>Settings</h2>
          <span>Keep every integration and automation aligned with operations.</span>
        </div>
      </div>

      <section className="settings-grid">
        {settingsLinks.map(setting => (
          <article key={setting.key} className="settings-card">
            <div className="settings-card-header">
              <h3>{setting.label}</h3>
              <span>{setting.description}</span>
            </div>
            <button className="button button-secondary" type="button">
              {setting.actionLabel} <LuArrowUpRight aria-hidden />
            </button>
          </article>
        ))}
      </section>
    </MainLayout>
  );
}
