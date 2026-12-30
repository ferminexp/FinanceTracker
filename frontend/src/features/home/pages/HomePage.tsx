import { useTranslation } from 'react-i18next';
import styles from './HomePage.module.css';

// Pantalla inicial mínima; sin lógica de negocio ni llamadas a la API.
export function HomePage() {
  const { t } = useTranslation();

  return (
    <section className={styles.hero} aria-labelledby="home-title">
      <h1 id="home-title" className={styles.title}>
        {t('home.title')}
      </h1>
      <p className={styles.welcome}>{t('home.welcome')}</p>
      <p className={styles.description}>{t('home.description')}</p>
    </section>
  );
}
