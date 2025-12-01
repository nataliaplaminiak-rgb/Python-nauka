

export interface DictionaryTerm {
  term: string;
  definition: string;
}

export interface LineExplanation {
  lineNumber: number;
  explanation: string;
}

export interface VisualizationData {
  title: string;
  labels: string[];
  data: number[];
  dataLabel: string;
}

export interface CodeAnalysis {
  simulatedOutput: string;
  generalExplanation: string;
  lineByLine: LineExplanation[];
  tips: string[];
  dictionary: DictionaryTerm[];
  visualization?: VisualizationData | null;
  error?: string; // If the code has a syntax error
}

export interface VerificationResult {
  correct: boolean;
  feedback: string;
}

export interface Lesson {
  id: string;
  title: string;
  description: string;
  task: string;
  initialCode: string;
}

export enum AppState {
  IDLE = 'IDLE',
  ANALYZING = 'ANALYZING',
  SUCCESS = 'SUCCESS',
  ERROR = 'ERROR'
}

export enum AppMode {
  PLAYGROUND = 'PLAYGROUND',
  COURSE = 'COURSE',
  DEBUG = 'DEBUG',
  CREATIVE = 'CREATIVE'
}

export const EXAMPLES = {
  // --- PODSTAWY ---
  HELLO_WORLD: `# Pierwszy program każdego programisty
print("Witaj, świecie!")
imie = "Kasia"
print(f"Miło Cię poznać, {imie}!")`,
  
  VARIABLES: `# Zmienne to pudełka na dane
wiek = 25
wzrost = 1.75
czy_programuje = True

print(f"Wiek: {wiek}, Typ: {type(wiek)}")
print(f"Wzrost: {wzrost}, Typ: {type(wzrost)}")`,

  LOOPS: `# Pętle pozwalają powtarzać czynności
owoce = ["jabłko", "banan", "wiśnia"]

print("Lista zakupów:")
for owoc in owoce:
    print(f"- Kupić: {owoc}")
    
print("Koniec zakupów!")`,

  CONDITIONS: `# Instrukcje warunkowe (if/else)
liczba = 42

if liczba > 50:
    print("Liczba jest duża")
elif liczba == 42:
    print("To odpowiedź na sens życia!")
else:
    print("Liczba jest mała")`,

  // --- ANALIZA DANYCH ---
  DATA_STATS: `# 1. Podstawowe statystyki (Suma i Średnia)
oceny = [4, 5, 3, 5, 4, 6, 3, 5]

suma = sum(oceny)
ilosc = len(oceny)
srednia = suma / ilosc

print(f"Oceny: {oceny}")
print(f"Suma punktów: {suma}")
print(f"Średnia ocen: {srednia:.2f}")`,

  DATA_FILTER: `# 2. Filtrowanie danych (Wybieranie elementów)
ceny = [15, 120, 45, 200, 10, 350]

# Szukamy produktów droższych niż 100 zł
drogie_produkty = []

for cena in ceny:
    if cena > 100:
        drogie_produkty.append(cena)

print(f"Wszystkie ceny: {ceny}")
print(f"Ceny powyżej 100 zł: {drogie_produkty}")`,

  DATA_MAX_MIN: `# 3. Szukanie skrajnych wartości (Max/Min)
sprzedaz_tygodniowa = [120, 85, 200, 150, 90, 310, 180]

najwieksza_sprzedaz = max(sprzedaz_tygodniowa)
najmniejsza_sprzedaz = min(sprzedaz_tygodniowa)

print(f"Najlepszy dzień: {najwieksza_sprzedaz} sztuk")
print(f"Najsłabszy dzień: {najmniejsza_sprzedaz} sztuk")`,

  DATA_CLEANING: `# 4. Czyszczenie danych (Konwersja tekstu)
# Często dane przychodzą jako tekst i trzeba je naprawić
surowe_dane = ["100zł", "250zł", "  50zł ", "120zł"]
czyste_liczby = []

for wpis in surowe_dane:
    # Usuwamy "zł" i spacje, potem zamieniamy na liczbę
    czysta = int(wpis.replace("zł", "").strip())
    czyste_liczby.append(czysta)

print(f"Przed: {surowe_dane}")
print(f"Po: {czyste_liczby}")
print(f"Suma wydatków: {sum(czyste_liczby)}")`,

  DATA_FREQ: `# 5. Analiza częstości (Histogram słownikowy)
ankieta = ["Tak", "Nie", "Tak", "Może", "Nie", "Nie", "Tak"]
wyniki = {}

for glos in ankieta:
    if glos in wyniki:
        wyniki[glos] += 1
    else:
        wyniki[glos] = 1

print("Wyniki ankiety:")
print(wyniki)`,

  DATA_SORT: `# 6. Sortowanie danych
wyniki_biegaczy = [12.5, 10.2, 11.8, 9.9, 14.2]

# Sortowanie rosnące (od najszybszego)
wyniki_biegaczy.sort()

print("Ranking czasów (od najlepszego):")
for miejsce, czas in enumerate(wyniki_biegaczy, 1):
    print(f"Miejsce {miejsce}: {czas}s")`,

  DATA_TRANSFORM: `# 7. Transformacja danych (List Comprehension)
celsjusze = [0, 10, 20, 30, 100]

# Zamiana na Fahrenheita w jednej linijce
fahrenheity = [(temp * 9/5) + 32 for temp in celsjusze]

print(f"C: {celsjusze}")
print(f"F: {fahrenheity}")`,

  DATA_MERGE: `# 8. Łączenie danych (Funkcja zip)
imiona = ["Anna", "Tomek", "Ewa"]
punkty = [85, 92, 78]

# Łączymy dwie listy w pary
print("Raport punktowy:")
for imie, wynik in zip(imiona, punkty):
    print(f"Uczeń: {imie} -> {wynik} pkt")`,

  DATA_SEARCH: `# 9. Wyszukiwanie w danych
magazyn = ["młotek", "śrubokręt", "wiertarka", "piła"]
szukany_towar = "wiertarka"

if szukany_towar in magazyn:
    print(f"Produkt '{szukany_towar}' jest dostępny!")
else:
    print(f"Niestety, brak '{szukany_towar}' na stanie.")`,

  DATA_CHART: `# 10. Prosta wizualizacja tekstowa
kategorie = ["A", "B", "C", "D"]
wartosci = [5, 12, 3, 8]

print("Wykres sprzedaży:")
for kat, val in zip(kategorie, wartosci):
    pasek = "#" * val  # Powtórz znak # tyle razy ile wynosi wartość
    print(f"{kat} | {pasek} ({val})")`,

  // --- BIBLIOTEKI STANDARDOWE ---
  LIBS_MATH: `# Biblioteka 'math' - Matematyka
import math

# Liczba Pi
print(f"Pi: {math.pi:.4f}")

# Pierwiastek kwadratowy
liczba = 25
pierwiastek = math.sqrt(liczba)
print(f"Pierwiastek z {liczba} to {pierwiastek}")

# Zaokrąglanie w górę (sufit)
print(f"Sufit z 4.2: {math.ceil(4.2)}")`,

  LIBS_RANDOM: `# Biblioteka 'random' - Losowość
import random

# Losowa liczba całkowita z zakresu 1-10
losowa = random.randint(1, 10)
print(f"Wylosowano liczbę: {losowa}")

# Losowanie elementu z listy
kolory = ["czerwony", "zielony", "niebieski", "żółty"]
wybor = random.choice(kolory)
print(f"Wylosowany kolor: {wybor}")`,

  LIBS_DATETIME: `# Biblioteka 'datetime' - Czas i Data
import datetime

# Pobierz aktualną datę i czas
teraz = datetime.datetime.now()
print(f"Teraz: {teraz}")

# Formatowanie daty (Dzień-Miesiąc-Rok)
formatowana = teraz.strftime("%d-%m-%Y %H:%M")
print(f"Ładna data: {formatowana}")`
};

export const LESSONS: Lesson[] = [
  // --- PODSTAWY ---
  {
    id: 'l1',
    title: 'Witaj Świecie',
    description: 'Poznaj funkcję print(), która pozwala wypisywać tekst na ekranie.',
    task: 'Napisz program, który wypisze "Uczę się Pythona!" używając funkcji print.',
    initialCode: `# Użyj funkcji print(), aby wypisać tekst
`
  },
  {
    id: 'l2',
    title: 'Prosta Matematyka',
    description: 'Python to świetny kalkulator. Możesz dodawać (+), odejmować (-), mnożyć (*) i dzielić (/).',
    task: 'Stwórz dwie zmienne: a = 10 i b = 5. Wypisz ich sumę oraz iloczyn.',
    initialCode: `a = 10
b = 5

# Oblicz i wypisz sumę oraz iloczyn
`
  },
  {
    id: 'l3',
    title: 'Pętla For',
    description: 'Pętle pozwalają powtarzać kod. Pętla "for" jest idealna do przeglądania list.',
    task: 'Stwórz listę o nazwie "kolory" zawierającą "czerwony", "zielony", "niebieski". Użyj pętli for, aby wypisać każdy kolor.',
    initialCode: `kolory = []

# Napisz pętlę for
`
  },
  {
    id: 'l4',
    title: 'Warunki If',
    description: 'Programy muszą podejmować decyzje. Używamy do tego "if" (jeśli) oraz "else" (w przeciwnym razie).',
    task: 'Stwórz zmienną "wiek". Jeśli wiek jest większy lub równy 18, wypisz "Pełnoletni", w przeciwnym razie wypisz "Niepełnoletni".',
    initialCode: `wiek = 16

# Dodaj instrukcję warunkową if/else
`
  },

  // --- ANALIZA DANYCH (Nowe Lekcje) ---
  {
    id: 'l5',
    title: 'Średnia Arytmetyczna',
    description: 'W analizie danych często liczymy średnią. Potrzebujesz sumy elementów (funkcja sum()) i ich ilości (funkcja len()).',
    task: 'Oblicz i wypisz średnią wartość z listy "pomiary".',
    initialCode: `pomiary = [12.5, 10.0, 11.5, 14.0, 12.0]

# 1. Oblicz sumę
# 2. Oblicz ilość elementów
# 3. Podziel sumę przez ilość
`
  },
  {
    id: 'l6',
    title: 'Filtrowanie Listy',
    description: 'Analiza danych polega często na wybieraniu tylko interesujących nas elementów.',
    task: 'Stwórz nową listę "dodatnie", która będzie zawierać tylko liczby większe od zera z listy "liczby".',
    initialCode: `liczby = [5, -2, 10, -8, 3, 0]
dodatnie = []

# Użyj pętli for i instrukcji if
for x in liczby:
    pass # Tutaj wpisz warunek
    
print(dodatnie)
`
  },
  {
    id: 'l7',
    title: 'Szukanie Max/Min',
    description: 'W Pythonie funkcje max() i min() pozwalają błyskawicznie znaleźć największy i najmniejszy element.',
    task: 'Znajdź i wypisz najwyższą oraz najniższą temperaturę z podanej listy.',
    initialCode: `temperatury = [22, 19, 25, 31, 18, 24]

# Znajdź max i min
max_temp = ...
min_temp = ...

print(f"Max: {max_temp}, Min: {min_temp}")
`
  },
  {
    id: 'l8',
    title: 'Czyszczenie Danych',
    description: 'Dane często są "brudne" (np. zawierają zbędne znaki). Używamy .replace() do usuwania znaków i int() do zamiany tekstu na liczby.',
    task: 'Przekonwertuj listę cen (napisy z "USD") na czyste liczby całkowite i zapisz je w liście "ceny_int".',
    initialCode: `ceny_str = ["100USD", "50USD", "20USD"]
ceny_int = []

for cena in ceny_str:
    # Usuń "USD" i zamień na liczbę
    pass

print(ceny_int)
`
  },
  {
    id: 'l9',
    title: 'Histogram (Zliczanie)',
    description: 'Słowniki świetnie nadają się do zliczania wystąpień elementów.',
    task: 'Użyj słownika, aby policzyć, ile razy każdy kolor występuje w liście "glosy".',
    initialCode: `glosy = ["czerwony", "niebieski", "czerwony", "zielony", "niebieski", "czerwony"]
licznik = {}

for glos in glosy:
    # Jeśli kolor jest w słowniku, zwiększ o 1, w przeciwnym razie ustaw na 1
    pass

print(licznik)
`
  },
  {
    id: 'l10',
    title: 'Sortowanie Listy',
    description: 'Metoda .sort() porządkuje listę w miejscu (zmienia ją trwale).',
    task: 'Posortuj listę "wyniki" od najmniejszego do największego i wypisz ją.',
    initialCode: `wyniki = [98, 55, 12, 76, 33]

# Użyj metody sort()
`
  },
  {
    id: 'l11',
    title: 'Transformacja (List Comp)',
    description: 'List Comprehension to skrócony zapis tworzenia list. Pozwala zmienić każdy element starej listy w nowy.',
    task: 'Stwórz listę "kwadraty", która zawiera kwadraty liczb z listy "liczby" (liczba * liczba), używając skróconego zapisu.',
    initialCode: `liczby = [1, 2, 3, 4, 5]

# Użyj List Comprehension: [wyrażenie for x in lista]
kwadraty = ...

print(kwadraty)
`
  },
  {
    id: 'l12',
    title: 'Łączenie (Zip)',
    description: 'Funkcja zip() pozwala iterować przez dwie listy jednocześnie, łącząc ich elementy w pary.',
    task: 'Wypisz produkty wraz z ich cenami w formacie "Produkt: Cena".',
    initialCode: `produkty = ["Chleb", "Mleko", "Jajka"]
ceny = [4.50, 3.20, 12.00]

# Użyj pętli for z funkcją zip()
`
  },
  {
    id: 'l13',
    title: 'Wyszukiwanie Elementu',
    description: 'Operator "in" pozwala sprawdzić, czy element znajduje się w liście.',
    task: 'Sprawdź, czy "admin" znajduje się na liście "uzytkownicy". Jeśli tak, wypisz "Dostęp przyznany", w przeciwnym razie "Brak dostępu".',
    initialCode: `uzytkownicy = ["gość", "student", "nauczyciel"]
login = "admin"

# Użyj if oraz in
`
  },
  {
    id: 'l14',
    title: 'Wizualizacja Tekstowa',
    description: 'Możemy tworzyć proste wykresy mnożąc znaki (np. "#" * 5 da "#####").',
    task: 'Dla każdej liczby w liście "dane", wypisz pasek złożony ze znaków "=" o odpowiedniej długości.',
    initialCode: `dane = [2, 5, 8, 3]

print("Wykres:")
# Pętla for i mnożenie stringów
`
  },

  // --- BIBLIOTEKI STANDARDOWE ---
  {
    id: 'l15',
    title: 'Biblioteka Math',
    description: 'Python ma wbudowany moduł "math" do zaawansowanej matematyki. Aby go użyć, wpisz "import math".',
    task: 'Oblicz pole koła o promieniu r=5, używając wzoru Pole = pi * r^2. Użyj math.pi.',
    initialCode: `import math

r = 5
# Oblicz pole używając math.pi
pole = ...

print(f"Pole koła: {pole}")
`
  },
  {
    id: 'l16',
    title: 'Biblioteka Random',
    description: 'Moduł "random" pozwala generować liczby losowe. random.randint(a, b) losuje liczbę z zakresu.',
    task: 'Napisz symulator rzutu kostką sześcienną. Wylosuj liczbę od 1 do 6 i ją wypisz.',
    initialCode: `import random

# Wylosuj liczbę od 1 do 6
rzut = ...

print(f"Wyrzucono: {rzut}")
`
  },
  {
    id: 'l17',
    title: 'Biblioteka Datetime',
    description: 'Moduł "datetime" służy do obsługi dat i czasu. Funkcja datetime.datetime.now() zwraca obecny czas.',
    task: 'Pobierz aktualny czas i wypisz z niego tylko bieżący rok (używając .year).',
    initialCode: `import datetime

teraz = datetime.datetime.now()

# Wypisz bieżący rok
print(f"Mamy rok: {teraz.year}")
`
  }
];
