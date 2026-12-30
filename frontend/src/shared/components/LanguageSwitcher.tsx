import { useId, type ChangeEvent } from 'react';
import { useTranslation } from 'react-i18next';
import { changeLanguage } from '../../i18n/config';
import { isSupportedLanguage, SUPPORTED_LANGUAGES } from '../../i18n/languages';
import styles from './LanguageSwitcher.module.css';

// Selector de idioma accesible. La preferencia se persiste en localStorage a través del store.
export function LanguageSwitcher() {
  const { t, i18n } = useTranslation();
  const selectId = useId();

  const handleChange = (event: ChangeEvent<HTMLSelectElement>) => {
    const nextLanguage = event.target.value;

    if (isSupportedLanguage(nextLanguage)) {
      void changeLanguage(nextLanguage);
    }
  };

  return (
    <div className={styles.container}>
      <label className={styles.label} htmlFor={selectId}>
        {t('language.label')}
      </label>
      <select
        id={selectId}
        className={styles.select}
        value={i18n.language}
        onChange={handleChange}
      >
        {SUPPORTED_LANGUAGES.map((language) => (
          <option key={language} value={language}>
            {t(`language.options.${language}`)}
          </option>
        ))}
      </select>
    </div>
  );
}
