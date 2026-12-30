import { useTranslation } from 'react-i18next';
import { NavLink, Outlet } from 'react-router-dom';
import { LanguageSwitcher } from './LanguageSwitcher';
import styles from './AppLayout.module.css';

// Layout común: enlace de salto, cabecera con navegación y selector de idioma, contenido y pie.
export function AppLayout() {
  const { t } = useTranslation();

  return (
    <div className={styles.layout}>
      <a className={styles.skipLink} href="#main-content">
        {t('accessibility.skipToContent')}
      </a>

      <header className={styles.header}>
        <div className={styles.headerInner}>
          <NavLink className={styles.brand} to="/" end>
            {t('app.name')}
          </NavLink>

          <nav className={styles.nav} aria-label={t('navigation.primaryLabel')}>
            <ul className={styles.navList}>
              <li>
                <NavLink
                  className={({ isActive }) => (isActive ? styles.navLinkActive : styles.navLink)}
                  to="/"
                  end
                >
                  {t('navigation.home')}
                </NavLink>
              </li>
            </ul>
          </nav>

          <div className={styles.actions}>
            <LanguageSwitcher />
          </div>
        </div>
      </header>

      <main id="main-content" className={styles.main} tabIndex={-1}>
        <Outlet />
      </main>

      <footer className={styles.footer}>
        <p className={styles.footerText}>{t('footer.text')}</p>
      </footer>
    </div>
  );
}
