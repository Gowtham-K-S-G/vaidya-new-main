import { Languages, Stethoscope } from 'lucide-react';
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select"
import { translations } from '@/lib/i18n';

interface HeaderProps {
  language: string;
  setLanguage: (language: string) => void;
}

export default function Header({ language, setLanguage }: HeaderProps) {
  const t = translations[language as keyof typeof translations] || translations.en;

  return (
    <header className="sticky top-0 z-50 w-full border-b bg-background/95 backdrop-blur supports-[backdrop-filter]:bg-background/60">
      <div className="container flex h-16 items-center">
        <div className="mr-4 flex flex-col">
          <div className="flex items-center">
            <Stethoscope className="h-8 w-8 mr-2 text-primary" />
            <h1 className="text-2xl font-bold font-headline text-primary">
              {t.title}
            </h1>
          </div>
          <p className="text-sm text-muted-foreground ml-10">{t.tagline}</p>
        </div>
        <div className="flex flex-1 items-center justify-end space-x-4">
          <Select value={language} onValueChange={setLanguage}>
            <SelectTrigger className="w-[180px]">
              <div className="flex items-center gap-2">
                <Languages className="h-4 w-4" />
                <SelectValue placeholder={t.selectLanguage} />
              </div>
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="en">English</SelectItem>
              <SelectItem value="kn">ಕನ್ನಡ</SelectItem>
            </SelectContent>
          </Select>
        </div>
      </div>
    </header>
  );
}
