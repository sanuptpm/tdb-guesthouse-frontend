import { useAppDispatch, useAppSelector } from '@/shared/store/hooks'
import { Select } from '@/shared/ui/Select'
import { setLanguage, type Language } from '@/shared/i18n/settingsSlice'

/**
 * English / Malayalam switch. The label is always in both languages, so a devotee
 * who can't read the current one can still find it.
 */
export function LanguageSwitch() {
  const language = useAppSelector((state) => state.settings.language)
  const dispatch = useAppDispatch()

  return (
    <div className="flex items-center gap-2">
      <label htmlFor="language" className="text-sm font-medium">
        Language / <span lang="ml">ഭാഷ</span>
      </label>
      <Select
        id="language"
        tone="dark"
        value={language}
        onChange={(e) => dispatch(setLanguage(e.target.value as Language))}
      >
        <option value="en" lang="en">
          English
        </option>
        <option value="ml" lang="ml">
          മലയാളം
        </option>
      </Select>
    </div>
  )
}
