import { useTranslation } from 'react-i18next';
import { Link } from 'react-router-dom';
import styles from './NotFoundPage.module.css';

// Página 404 mínima con enlace de vuelta al inicio.
export function NotFoundPage() {
  const { t } = useTranslation();

  return (
    <section className={styles.notFound} aria-labelledby="not-found-title">
      <p className={styles.code}>{t('notFound.code')}</p>
      <h1 id="not-found-title" className={styles.title}>
        {t('notFound.title')}
      </h1>
      <p className={styles.description}>{t('notFound.description')}</p>
      <Link className={styles.backLink} to="/">
        {t('notFound.backHome')}
      </Link>
    </section>
  );
}
