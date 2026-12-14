# Sijaintisää (React Native + TypeScript)

Mobiilisovellus, joka hakee paikkakunnan koordinaatit sekä ajankohtaiset sää- ja ilmanlaatutiedot avoimista rajapinnoista ja laskee niiden pohjalta arvion ulkoilukelistä.

## Ominaisuudet

- **Paikkakuntahaku:** Hakee syötetyn paikkakunnan koordinaatit Open-Meteo Geocoding API:sta.
- **Ajankohtainen säädata:** Näyttää lämpötilan, suhteellisen ilmankosteuden, tuulen nopeuden (`m/s`) sekä säätilan kuvauksen.
- **Ulkoilukelin arviointi (`OutDoorScore`):** Hakee ilmanlaadun (European AQI) ja UV-indeksin Open-Meteo Air Quality API:sta, arvioi siitepölytilanteen lämpötilan ja kosteuden perusteella sekä koostaa sanallisen huomion keliolosuhteista.
- **Virheenkäsittely ja tilat:** Selkeät lataus- ja virheilmoitukset esimerkiksi tyhjälle hakukentälle, tuntemattomalle paikkakunnalle tai verkkovirheille.

## Käytetyt rajapinnat (API)

Sovellus käyttää maksuttomia, avoimia Open-Meteo-rajapintoja, jotka **eivät vaadi rekisteröitymistä tai API-avainta**:

- [Open-Meteo Geocoding API](https://open-meteo.com/en/docs/geocoding-api) – paikkakuntien haku koordinaateiksi
- [Open-Meteo Weather Forecast API](https://open-meteo.com/en/docs) – ajankohtaiset säätiedot
- [Open-Meteo Air Quality API](https://open-meteo.com/en/docs/air-quality-api) – ilmanlaatu (AQI) ja UV-indeksi

## Teknologiat

- React Native (Expo)
- TypeScript

## Projektin rakenne

    ├── App.tsx                         # Päänäkymä ja tilanhallinta
    └── src/
        ├── services/
        │   └── weatherServices.ts      # API-haut ja ulkoilukelin laskentalogiikka
        └── types/
            └── weather.ts              # TypeScript-tyyppimäärittelyt

## Asennus ja käynnistys

1. Kloonaa repositorio ja siirry projektikansioon:

       git clone https://github.com/KoskiTu/Viikkoteht-v-7.git
       cd Viikkoteht7

2. Asenna riippuvuudet:

       npm install

3. Käynnistä kehityspalvelin:

       npx expo start

4. Avaa sovellus Expo Go -sovelluksella puhelimessa tai emulaattorilla.
