import { useAppDispatch, useAppSelector } from '../store/hooks'
import { setLanguage, type Language } from '../store/settingsSlice'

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
      <select
        id="language"
        value={language}
        onChange={(e) => dispatch(setLanguage(e.target.value as Language))}
        className="rounded border border-white/60 bg-orange-900 px-2 py-1 text-white"
      >
        <option value="en" lang="en">
          English
        </option>
        <option value="ml" lang="ml">
          മലയാളം
        </option>
      </select>
    </div>
  )
}
