import { AppStartup } from "../../pwa/AppStartup";
import styles from "./launch.module.css";

export default function PwaWelcomePage() {
  return <div className={styles.launchSurface}><AppStartup /></div>;
}
