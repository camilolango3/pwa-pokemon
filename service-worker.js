const CACHE_NAME = "pokedex-go-v2";


const ARCHIVOS_APP = [
    "./",
    "./index.html",
    "./manifest.json"
];



/* ==========================================
   INSTALAR
========================================== */

self.addEventListener(
    "install",
    event => {

        console.log(
            "🟢 Instalando Pokédex GO..."
        );


        event.waitUntil(

            caches
                .open(CACHE_NAME)
                .then(cache => {

                    return cache.addAll(
                        ARCHIVOS_APP
                    );

                })

        );


        self.skipWaiting();

    }
);



/* ==========================================
   ACTIVAR
========================================== */

self.addEventListener(
    "activate",
    event => {

        console.log(
            "🟢 Service Worker activado"
        );


        event.waitUntil(

            caches
                .keys()
                .then(keys => {

                    return Promise.all(

                        keys
                            .filter(
                                key =>
                                    key !==
                                    CACHE_NAME
                            )
                            .map(
                                key =>
                                    caches.delete(
                                        key
                                    )
                            )

                    );

                })

        );


        self.clients.claim();

    }
);



/* ==========================================
   PETICIONES
========================================== */

self.addEventListener(
    "fetch",
    event => {

        const url =
            new URL(
                event.request.url
            );


        /*
            Peticiones a PokéAPI
            -------------------
            Primero intenta Internet.
            Si falla, intenta usar caché.
        */

        if (
            url.hostname ===
            "pokeapi.co"
        ) {

            event.respondWith(

                fetch(
                    event.request
                )
                .then(response => {

                    const copia =
                        response.clone();


                    caches
                        .open(CACHE_NAME)
                        .then(cache => {

                            cache.put(
                                event.request,
                                copia
                            );

                        });


                    return response;

                })
                .catch(() => {

                    return caches.match(
                        event.request
                    );

                })

            );


            return;

        }



        /*
            Para nuestra aplicación:
            primero usa caché.
        */

        event.respondWith(

            caches
                .match(
                    event.request
                )
                .then(
                    cachedResponse => {

                        if (
                            cachedResponse
                        ) {

                            return cachedResponse;

                        }


                        return fetch(
                            event.request
                        )
                        .then(
                            response => {

                                return response;

                            }
                        );

                    }
                )
                .catch(() => {

                    return caches.match(
                        "./index.html"
                    );

                })

        );

    }
);
