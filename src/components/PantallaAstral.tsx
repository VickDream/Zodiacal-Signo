// src/components/PantallaAstral.tsx
import { useTemporadaAstral } from '../hooks/useTemporadaAstral';
import { usePrediccionMensual } from '../hooks/usePrediccionMensual';
import React, { useState } from 'react';
import { DiccionarioIconos } from './IconosSignos';
import { LluviaCosmica } from './LluviaCosmica';
import { signos } from '../data/signos';
import type { Signo } from '../data/signos';
import '../styles/PantallaAstral.css';

export const PantallaAstral: React.FC = () => {
  const { signoActual } = useTemporadaAstral();
  const [signosCarrusel] = useState(() => {
    const signosMezclados = Object.values(signos);

    for (let indice = signosMezclados.length - 1; indice > 0; indice--) {
      const indiceAleatorio = Math.floor(Math.random() * (indice + 1));
      [signosMezclados[indice], signosMezclados[indiceAleatorio]] = [
        signosMezclados[indiceAleatorio],
        signosMezclados[indice],
      ];
    }

    return signosMezclados;
  });
  const [signoDePrueba, setSignoDePrueba] = useState<string>(() => {
    const indiceAleatorio = Math.floor(Math.random() * signosCarrusel.length);
    return signosCarrusel[indiceAleatorio].id;
  });

  const [prevSigno, setPrevSigno] = useState<Signo | null>(null);
  const [currSigno, setCurrSigno] = useState<Signo | null>(null);

  // ⬇️ TODOS los hooks van arriba, antes de cualquier return condicional

  const idActivo = signoDePrueba || signoActual?.id || "aries";
  const rutaIconoActivo =
    DiccionarioIconos[idActivo] || DiccionarioIconos["aries"];

  const moverCarrusel = (direccion: number) => {
    const indiceActual = signosCarrusel.findIndex((signo) => signo.id === idActivo);
    const siguienteIndice =
      (indiceActual + direccion + signosCarrusel.length) % signosCarrusel.length;
    setSignoDePrueba(signosCarrusel[siguienteIndice].id);
  };

  // ✨ El signo que se debe mostrar: si hay uno seleccionado manualmente, ese;
  // si no, el signo actual según la fecha
  const signoMostrado = signoDePrueba ? signos[signoDePrueba] : signoActual;

  const {
    texto: prediccionMensual,
    cargando: cargandoPrediccion,
    error,
    reintentar,
  } = usePrediccionMensual(idActivo, signoMostrado?.prediccionBase || "");

  // Ajuste de estado durante el render: detecta el cambio de signo actual
  const signoParaFondo = signoMostrado;
  if (signoParaFondo && signoParaFondo.id !== currSigno?.id) {
    setPrevSigno(currSigno);
    setCurrSigno(signoParaFondo);
  }

  // ⬇️ Return condicional DESPUÉS de todos los hooks
  if (!signoActual || !signoMostrado) {
    return (
      <div className="pantalla-cargando">
        <div className="estrellas-fondo">
          <span
            className="estrella"
            style={{ top: "15%", left: "20%", animationDelay: "0s" }}
          ></span>
          <span
            className="estrella"
            style={{ top: "25%", left: "80%", animationDelay: "0.5s" }}
          ></span>
          <span
            className="estrella"
            style={{ top: "70%", left: "15%", animationDelay: "1s" }}
          ></span>
          <span
            className="estrella"
            style={{ top: "80%", left: "75%", animationDelay: "1.5s" }}
          ></span>
          <span
            className="estrella"
            style={{ top: "40%", left: "10%", animationDelay: "2s" }}
          ></span>
          <span
            className="estrella"
            style={{ top: "60%", left: "90%", animationDelay: "2.5s" }}
          ></span>
        </div>

        <div className="spinner-cosmico">
          <div className="aura-cosmica"></div>
          <div className="anillo-exterior"></div>
          <div className="anillo-interior"></div>
          <div className="punto-central"></div>
          <div className="orbita orbita-1">
            <div className="particula"></div>
          </div>
          <div className="orbita orbita-2">
            <div className="particula"></div>
          </div>
        </div>

        <p className="texto-cargando">
          Calculando la alineación de los astros...
        </p>
      </div>
    );
  }

  const estiloDinamicoAltasPrestaciones = {
    "--bg-signo-1": signoMostrado.colorFondo1,
    "--bg-signo-2": signoMostrado.colorFondo2,
    "--destello-signo": signoMostrado.colorDestello,
  } as React.CSSProperties;

  return (
    <div className="escenario-astral" style={estiloDinamicoAltasPrestaciones}>
      {/* Fondo animado para transición suave (crossfade) al cambiar de signo */}
      <div
        key={currSigno?.id ?? "cargando"}
        className="fondo-animado"
        style={{
          background: `radial-gradient(circle at center, ${prevSigno?.colorFondo1 ?? currSigno?.colorFondo1 ?? "#0a0505"}, ${prevSigno?.colorFondo2 ?? currSigno?.colorFondo2 ?? "#07050f"})`,
        }}
      />

      <LluviaCosmica IconoActual={rutaIconoActivo} />

      <div className="panel-derecho">
        <img src={rutaIconoActivo} alt={idActivo} className="icono-giratorio" />
      </div>

      <main key={idActivo} className="tarjeta-astral">
        <section className="tarjeta-header">
          <h1>Temporada de {signoMostrado.nombre}</h1>
          <h2>"{signoMostrado.fraseClave}"</h2>
          {signoDePrueba && <span className="badge-estado">✦ Explorando</span>}
        </section>

        <section className="tarjeta-detalles">
          <ul>
            <li>
              <strong>Elemento:</strong> {signoMostrado.elemento}
            </li>
            <li>
              <strong>Planeta Regente:</strong> {signoMostrado.planetaRegente}
            </li>
            <li>
              <strong>Período:</strong> Del {signoMostrado.fechaInicio.dia}/
              {signoMostrado.fechaInicio.mes} al {signoMostrado.fechaFin.dia}/
              {signoMostrado.fechaFin.mes}
            </li>
          </ul>
        </section>

        <section className="tarjeta-prediccion">
          <h3>Predicción del ciclo</h3>
          {cargandoPrediccion ? (
            <p className="prediccion-cargando">Consultando los astros...</p>
          ) : error ? (
            <div className="contenedor-prediccion-error">
              <p className="prediccion-error">
                Los astros están nublados... No pudimos consultar tu predicción
                ahora mismo. Inténtalo de nuevo en un momento.
              </p>
              <button className="btn-reintentar" onClick={reintentar}>
                ↻ Reintentar consulta
              </button>
            </div>
          ) : (
            <p>{prediccionMensual}</p>
          )}
        </section>
      </main>

      <nav className="carrusel-signos" aria-label="Carrusel de signos zodiacales">
        <button
          className="control-carrusel anterior"
          onClick={() => moverCarrusel(-1)}
          aria-label="Signo anterior"
        >
          ‹
        </button>
        <div className="pista-carrusel">
          {[-2, -1, 0, 1, 2].map((desplazamiento) => {
            const indiceActual = signosCarrusel.findIndex(
              (signo) => signo.id === idActivo,
            );
            const indice =
              (indiceActual + desplazamiento + signosCarrusel.length) %
              signosCarrusel.length;
            const signo = signosCarrusel[indice];
            const activo = desplazamiento === 0;

            return (
              <button
                key={signo.id}
                className={`tarjeta-carrusel ${activo ? "seleccionada" : ""}`}
                onClick={() => setSignoDePrueba(signo.id)}
                aria-label={`Explorar ${signo.nombre}`}
                aria-current={activo ? "true" : undefined}
                style={{ "--posicion-carrusel": desplazamiento } as React.CSSProperties}
              >
                <img src={DiccionarioIconos[signo.id]} alt="" />
                <span>{signo.nombre}</span>
              </button>
            );
          })}
        </div>
        <button
          className="control-carrusel siguiente"
          onClick={() => moverCarrusel(1)}
          aria-label="Signo siguiente"
        >
          ›
        </button>
        <span className="contador-carrusel">
          {signosCarrusel.findIndex((signo) => signo.id === idActivo) + 1} / {signosCarrusel.length}
        </span>
      </nav>
    </div>
  );
};
