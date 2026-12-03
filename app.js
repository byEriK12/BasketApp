// ==========================
    // Utilidades
    // ==========================
    const norm = (s)=> (s||"").toString().trim().toLowerCase();
    const fmtPct = (x)=> isFinite(x) ? `${(Math.round(x*10)/10).toFixed(1)}%` : '-';
    const fmt1 = (x)=> isFinite(x) ? (Math.round(x*10)/10).toFixed(1) : '-';
    const plural = (value, singular, pluralForm) => value === 1 ? singular : pluralForm;

    // ==========================
    // Clases (migración de Python a JS)
    // ==========================
    class Partido{
      constructor({id = null, formato, resultado, puntos_totales, puntos_rivales, minutos, puntos, asistencias, rebotes, tapones, triples_intentados, triples_anotados, jugadores_equipo, jugadores_rivales}){
        this.id = id;
        this.formato = formato; this.resultado = !!resultado;
        this.puntos_totales = puntos_totales; this.puntos_rivales = puntos_rivales;
        this.minutos = minutos || 0;
        this.jugoEric = puntos !== null && puntos !== undefined;
        this.puntos = this.jugoEric ? puntos : 0;
        this.asistencias = this.jugoEric ? asistencias : 0;
        this.rebotes = this.jugoEric ? rebotes : 0;
        this.tapones = this.jugoEric ? tapones : 0;
        this.triples_intentados = this.jugoEric ? triples_intentados : 0;
        this.triples_anotados = this.jugoEric ? triples_anotados : 0;
        this.jugadores_equipo = jugadores_equipo || [];
        this.jugadores_rivales = jugadores_rivales || [];
      }
      calcular_porcentaje_triples(){ return this.triples_intentados === 0 ? 0 : (this.triples_anotados / this.triples_intentados * 100); }
      calcular_mas_menos(){ return this.puntos_totales - this.puntos_rivales; }
      calcular_mas_menos_jugadores_equipo(){ const r={}; for(const j of this.jugadores_equipo) r[j]=(r[j]||0)+this.calcular_mas_menos(); return r; }
      calcular_mas_menos_jugadores_rivales(){ const r={}; for(const j of this.jugadores_rivales) r[j]=(r[j]||0)-this.calcular_mas_menos(); return r; }
      calcular_valoracion(){ return this.jugoEric ? this.puntos + this.rebotes + this.asistencias + this.tapones - (3*(this.triples_intentados - this.triples_anotados)) + this.calcular_mas_menos() : 0; }
      calcular_contribucion(){ return this.jugoEric ? this.puntos + 2*this.asistencias : 0; }
      calcular_puntos_por_minuto(){ return this.jugoEric && this.minutos ? this.puntos/this.minutos : 0; }
      calcular_rebotes_por_minuto(){ return this.jugoEric && this.minutos ? this.rebotes/this.minutos : 0; }
      calcular_asistencias_por_minuto(){ return this.jugoEric && this.minutos ? this.asistencias/this.minutos : 0; }
      calcular_tapones_por_minuto(){ return this.jugoEric && this.minutos ? this.tapones/this.minutos : 0; }
    }

    class Temporada{
      constructor(partidos){ this.partidos = partidos; }

      calcular_estadisticas_totales(){
        let ptsT=0, ptsR=0, min=0, pts=0, ast=0, reb=0, blk=0, t3i=0, t3a=0;
        for(const p of this.partidos){
          ptsT+=p.puntos_totales; ptsR+=p.puntos_rivales;
          if(p.jugoEric){
            min+=p.minutos; pts+=p.puntos; ast+=p.asistencias; reb+=p.rebotes; blk+=p.tapones; t3i+=p.triples_intentados; t3a+=p.triples_anotados;
          }
        }
        return {
          partidos:this.partidos.length,
          partidos_eric:this.partidos.filter(p => p.jugoEric).length,
          puntos_totales:ptsT, puntos_rivales:ptsR, minutos:min,
          puntos:pts, asistencias:ast, rebotes:reb, tapones:blk,
          triples_intentados:t3i, triples_anotados:t3a
        };
      }

      estadisticas_por_partido(){
        const t=this.calcular_estadisticas_totales(); const n=Math.max(t.partidos,1);
        const nEric=Math.max(t.partidos_eric,1);
        return {
          puntos_equipo_pp: +(t.puntos_totales/n).toFixed(1),
          puntos_rivales_pp: +(t.puntos_rivales/n).toFixed(1),
          minutos_pp: +(t.minutos/nEric).toFixed(1),
          puntos_pp: +(t.puntos/nEric).toFixed(1), rebotes_pp: +(t.rebotes/nEric).toFixed(1), asistencias_pp: +(t.asistencias/nEric).toFixed(1), tapones_pp: +(t.tapones/nEric).toFixed(1),
          triples_i_pp: +(t.triples_intentados/nEric).toFixed(1), triples_a_pp: +(t.triples_anotados/nEric).toFixed(1),
          pct_triples: t.triples_intentados? +((t.triples_anotados/t.triples_intentados*100).toFixed(2)) : 0
        }
      }

      jugadores_disponibles(minPartidos=5){
        const pj={};
        for(const p of this.partidos){
          for(const j of [...p.jugadores_equipo, ...p.jugadores_rivales]) pj[j]=(pj[j]||0)+1;
        }
        const arr=Object.entries(pj).filter(([,n])=>n>=minPartidos).sort((a,b)=> a[0].localeCompare(b[0]));
        return arr; // [ [jugador, partidos], ... ]
      }

      calcular_mas_menos_total_jugadores(){
        const mm={};
        for(const p of this.partidos){
          for(const [j,v] of Object.entries(p.calcular_mas_menos_jugadores_equipo())) mm[j]=(mm[j]||0)+v;
          for(const [j,v] of Object.entries(p.calcular_mas_menos_jugadores_rivales())) mm[j]=(mm[j]||0)+v;
        }
        return Object.entries(mm).sort((a,b)=> b[1]-a[1]);
      }

      calcular_mas_menos_por_partido_jugadores(){
        const mm={}, pj={};
        for(const p of this.partidos){
          for(const [j,v] of Object.entries(p.calcular_mas_menos_jugadores_equipo())){ mm[j]=(mm[j]||0)+v; pj[j]=(pj[j]||0)+1; }
          for(const [j,v] of Object.entries(p.calcular_mas_menos_jugadores_rivales())){ mm[j]=(mm[j]||0)+v; pj[j]=(pj[j]||0)+1; }
        }
        const prom={};
        for(const j of Object.keys(mm)) if(pj[j]>=5) prom[j]=mm[j]/pj[j];
        return Object.entries(prom).sort((a,b)=> b[1]-a[1]);
      }

      calcular_win_rate_total_de_jugadores(){
        const wr={}, pj={};
        for(const p of this.partidos){
          for(const j of p.jugadores_equipo){ wr[j]=(wr[j]||0)+(p.resultado?1:0); pj[j]=(pj[j]||0)+1; }
          for(const j of p.jugadores_rivales){ wr[j]=(wr[j]||0)+(!p.resultado?1:0); pj[j]=(pj[j]||0)+1; }
        }
        const out=[];
        for(const j of Object.keys(wr)) if(pj[j]>=5) out.push([j, +(wr[j]/pj[j]*100).toFixed(1), pj[j]]);
        return out.sort((a,b)=> b[1]-a[1]);
      }

      calcular_win_rate_equipo(equipo){
        const teamSet = new Set(equipo.map(x=>norm(x)));
        let partidos_eq=0, wins=0;
        for(const p of this.partidos){
          const eq = new Set(p.jugadores_equipo.map(norm));
          const rv = new Set(p.jugadores_rivales.map(norm));
          if(equalSets(teamSet, eq)){ partidos_eq++; if(p.resultado) wins++; }
          else if(equalSets(teamSet, rv)){ partidos_eq++; if(!p.resultado) wins++; }
        }
        if(partidos_eq>0) return {"win rate": +(wins/partidos_eq*100).toFixed(1), partidos: partidos_eq};
        return { mensaje: "No han jugado partidos juntos." };
      }

      calcular_win_rate_estimado(equipo){
        const wr = this.calcular_win_rate_total_de_jugadores();
        const wrMap = Object.fromEntries(wr.map(([j,w,])=>[norm(j), w]));
        const pjMap = Object.fromEntries(wr.map(([j,,pj])=>[norm(j), pj]));
        let sum=0, total=0; let faltan=[];
        for(let j of equipo){
          const k=norm(j);
          if(k in wrMap){ sum += wrMap[k]*pjMap[k]; total += pjMap[k]; }
          else faltan.push(j);
        }
        if(total>0) return {estimado: +(sum/total).toFixed(1), faltan};
        return {estimado: null, faltan};
      }

      calcular_mas_menos_por_partido_equipo(equipo){
        const teamSet = new Set(equipo.map(norm));
        let partidos_eq = 0, mas_menos = 0;
        for(const p of this.partidos){
          const eq = new Set(p.jugadores_equipo.map(norm));
          const rv = new Set(p.jugadores_rivales.map(norm));
          if(equalSets(teamSet, eq)){ partidos_eq++; mas_menos += p.calcular_mas_menos(); }
          else if(equalSets(teamSet, rv)){ partidos_eq++; mas_menos -= p.calcular_mas_menos(); }
        }
        if(partidos_eq > 0) return {mas_menos: +(mas_menos / partidos_eq).toFixed(1), partidos: partidos_eq};
        return {mensaje: 'No han jugado partidos juntos.'};
      }

      calcular_mas_menos_por_partido_estimado(equipo){
        const mm = this.calcular_mas_menos_por_partido_jugadores();
        const mmMap = Object.fromEntries(mm.map(([j, valor]) => [norm(j), valor]));
        const pjMap = {};
        for(const p of this.partidos){
          for(const j of [...p.jugadores_equipo, ...p.jugadores_rivales]) pjMap[norm(j)] = (pjMap[norm(j)] || 0) + 1;
        }
        let suma = 0, total = 0, faltan = [];
        for(const nombre of equipo){
          const clave = norm(nombre);
          if(clave in mmMap){ suma += mmMap[clave] * pjMap[clave]; total += pjMap[clave]; }
          else faltan.push(nombre);
        }
        if(total > 0) return {estimado: +(suma / total).toFixed(1), faltan};
        return {estimado: null, faltan};
      }

      calcular_rachas_jugador(nombreJugador){
        const jugadorNorm = norm(nombreJugador);
        let rachaVictorias = 0, rachaDerrotas = 0, actual = 0, tipoActual = '';
        let victoriasSeguidas = 0, derrotasSeguidas = 0;
        for(const p of this.partidos){
          const enEquipo = p.jugadores_equipo.some(j => norm(j) === jugadorNorm);
          const enRivales = p.jugadores_rivales.some(j => norm(j) === jugadorNorm);
          if(!enEquipo && !enRivales) continue;
          const gano = enEquipo === p.resultado;
          if(gano){
            victoriasSeguidas++;
            derrotasSeguidas = 0;
            rachaVictorias = Math.max(rachaVictorias, victoriasSeguidas);
          }else{
            derrotasSeguidas++;
            victoriasSeguidas = 0;
            rachaDerrotas = Math.max(rachaDerrotas, derrotasSeguidas);
          }
          const tipoPartido = gano ? 'victorias' : 'derrotas';
          actual = tipoActual === tipoPartido ? actual + 1 : 1;
          tipoActual = tipoPartido;
        }
        return {rachaVictorias, rachaDerrotas, actual, tipoActual};
      }

      calcular_perfil_equipo(nombreJugador){
        const jugadorNorm = norm(nombreJugador);
        const relaciones = {aliado: {}, lastre: {}, abuson: {}, nemesis: {}};
        const registrar = (grupo, jugador, gano) => {
          const clave = norm(jugador);
          if(!relaciones[grupo][clave]) relaciones[grupo][clave] = {nombre: jugador, partidos: 0, victorias: 0};
          relaciones[grupo][clave].partidos++;
          if(gano) relaciones[grupo][clave].victorias++;
        };
        for(const p of this.partidos){
          const enEquipo = p.jugadores_equipo.some(j => norm(j) === jugadorNorm);
          const enRivales = p.jugadores_rivales.some(j => norm(j) === jugadorNorm);
          if(!enEquipo && !enRivales) continue;
          const companeros = enEquipo ? p.jugadores_equipo : p.jugadores_rivales;
          const rivales = enEquipo ? p.jugadores_rivales : p.jugadores_equipo;
          const gano = enEquipo === p.resultado;
          companeros.filter(j => norm(j) !== jugadorNorm).forEach(j => registrar('aliado', j, gano));
          rivales.forEach(j => registrar('abuson', j, gano));
        }
        const mejor = (grupo, ascendente) => {
          const candidatos = Object.values(relaciones[grupo]).filter(item => item.partidos >= 5);
          candidatos.forEach(item => item.win_rate = item.victorias / item.partidos * 100);
          candidatos.sort((a, b) => ascendente ? a.win_rate - b.win_rate : b.win_rate - a.win_rate || b.partidos - a.partidos);
          return candidatos[0] || null;
        };
        return {
          aliado: mejor('aliado', false),
          lastre: mejor('aliado', true),
          abuson: mejor('abuson', false),
          nemesis: mejor('abuson', true)
        };
      }

      filtrar_partidos_clutch(){
        const clutch=[];
        for(const p of this.partidos){
          const ganador = Math.max(p.puntos_totales, p.puntos_rivales);
          const perdedor = Math.min(p.puntos_totales, p.puntos_rivales);
          const pct = perdedor/ganador*100;
          if(pct>75) clutch.push(p);
        }
        return clutch;
      }

      calcular_win_rate_clutch(){
        const backup = this.partidos;
        const clutch = this.filtrar_partidos_clutch();
        if(clutch.length===0) return [];
        this.partidos = clutch;
        const wr = this.calcular_win_rate_total_de_jugadores();
        this.partidos = backup;
        return wr;
      }

      calcular_estadisticas_avanzadas(){
        const t = this.calcular_estadisticas_totales();
        const comp = {}, riv = {};
        for (const p of this.partidos){
          for (const j of p.jugadores_equipo) comp[j] = (comp[j] || 0) + 1;
          for (const j of p.jugadores_rivales) riv[j] = (riv[j] || 0) + 1;
        }
        const ordenComp = Object.keys(comp).sort((a,b)=> comp[b] - comp[a]);
        const ordenRiv = Object.keys(riv).sort((a,b)=> riv[b] - riv[a]);
        const jugadores_equipo = ordenComp.slice(1,4);
        const jugadores_rivales = ordenRiv.slice(0,3);

        let valoracion = 0, contribucion = 0, win = 0, mas_menos = 0, ppm = 0, rpm = 0, apm = 0, bpm = 0;
        let puntos_equipo_eric = 0;

        for (const p of this.partidos){
          if (p.jugoEric){
            valoracion += p.calcular_valoracion();
            contribucion += p.calcular_contribucion();
            if (p.resultado) win += 1;
            mas_menos += p.calcular_mas_menos();
            ppm += p.calcular_puntos_por_minuto();
            rpm += p.calcular_rebotes_por_minuto();
            apm += p.calcular_asistencias_por_minuto();
            bpm += p.calcular_tapones_por_minuto();
            puntos_equipo_eric += p.puntos_totales;
          }
        }
        const n = this.partidos.filter(p => p.jugoEric).length || 1;
        return {
          jugadores_equipo, jugadores_rivales,
          valoracion, valoracion_por_partido: valoracion / n, contribucion,
          win_rate: (win / n) * 100,
          mas_menos,
          puntos_por_minuto: ppm / n,
          rebotes_por_minuto: rpm / n,
          asistencias_por_minuto: apm / n,
          tapones_por_minuto: bpm / n,
          puntos_totales_equipo: puntos_equipo_eric // <-- Refleja solo partidos disputados por Eric
        };
      }

      // Nuevo método para calcular estadísticas de un jugador específico
      calcular_estadisticas_jugador(nombreJugador){
        const jugadorNorm = norm(nombreJugador);
        let partidos_jugados = 0, victorias = 0;
        let puntos_totales = 0, asistencias_totales = 0, rebotes_totales = 0, tapones_totales = 0;
        let triples_intentados_totales = 0, triples_anotados_totales = 0, minutos_totales = 0;
        let mas_menos_total = 0, valoracion_total = 0, contribucion_total = 0;
        let puntos_equipo_total = 0;

        for(const p of this.partidos){
          const enEquipo = p.jugadores_equipo.some(j => norm(j) === jugadorNorm);
          const enRivales = p.jugadores_rivales.some(j => norm(j) === jugadorNorm);
          
          if((enEquipo || enRivales) && !(jugadorNorm === 'eric' && !p.jugoEric)){
            partidos_jugados++;
            
            if(enEquipo){
              if(p.resultado) victorias++;
              mas_menos_total += p.calcular_mas_menos();
              puntos_equipo_total += p.puntos_totales;
            } else {
              if(!p.resultado) victorias++;
              mas_menos_total -= p.calcular_mas_menos();
              puntos_equipo_total += p.puntos_rivales;
            }
            
            // Solo sumamos las estadísticas individuales si es "Eric" (el jugador principal)
            if(jugadorNorm === 'eric' && p.jugoEric){
              puntos_totales += p.puntos;
              asistencias_totales += p.asistencias;
              rebotes_totales += p.rebotes;
              tapones_totales += p.tapones;
              triples_intentados_totales += p.triples_intentados;
              triples_anotados_totales += p.triples_anotados;
              minutos_totales += p.minutos;
              valoracion_total += p.calcular_valoracion();
              contribucion_total += p.calcular_contribucion();
            }
          }
        }

        const win_rate = partidos_jugados > 0 ? (victorias / partidos_jugados * 100) : 0;
        const pct_triples = triples_intentados_totales > 0 ? (triples_anotados_totales / triples_intentados_totales * 100) : 0;

        return {
          nombre: nombreJugador,
          partidos_jugados,
          victorias,
          win_rate,
          puntos_totales,
          asistencias_totales,
          rebotes_totales,
          tapones_totales,
          triples_intentados_totales,
          triples_anotados_totales,
          pct_triples,
          minutos_totales,
          mas_menos_total,
          valoracion_total,
          contribucion_total,
          puntos_equipo_total,
          // Promedios por partido
          puntos_pp: partidos_jugados > 0 ? puntos_totales / partidos_jugados : 0,
          asistencias_pp: partidos_jugados > 0 ? asistencias_totales / partidos_jugados : 0,
          rebotes_pp: partidos_jugados > 0 ? rebotes_totales / partidos_jugados : 0,
          tapones_pp: partidos_jugados > 0 ? tapones_totales / partidos_jugados : 0,
          minutos_pp: partidos_jugados > 0 ? minutos_totales / partidos_jugados : 0,
          mas_menos_pp: partidos_jugados > 0 ? mas_menos_total / partidos_jugados : 0,
          // Estadísticas por minuto
          puntos_por_minuto: minutos_totales > 0 ? puntos_totales / minutos_totales : 0,
          asistencias_por_minuto: minutos_totales > 0 ? asistencias_totales / minutos_totales : 0,
          rebotes_por_minuto: minutos_totales > 0 ? rebotes_totales / minutos_totales : 0,
          tapones_por_minuto: minutos_totales > 0 ? tapones_totales / minutos_totales : 0
        };
      }

      // Nuevo método para calcular estadísticas según el tipo de partido
        calcular_estadisticas_por_tipo_de_partido() {
        if (this.partidos.length === 0) return {};
        const tipos = {};
        for (const p of this.partidos) {
            const tipo = getPuntuacionCategoria(p);
          if (!(tipo in tipos)) {
            tipos[tipo] = {
              partidos: 0,
              puntos_totales: 0,
              puntos_rivales: 0,
              minutos: 0,
              puntos: 0,
              asistencias: 0,
              rebotes: 0,
              tapones: 0,
              triples_intentados: 0,
              triples_anotados: 0
            };
          }
          tipos[tipo].partidos += 1;
          tipos[tipo].puntos_totales += p.puntos_totales;
          tipos[tipo].puntos_rivales += p.puntos_rivales;
          if(p.jugoEric){
            tipos[tipo].minutos += p.minutos;
            tipos[tipo].puntos += p.puntos;
            tipos[tipo].asistencias += p.asistencias;
            tipos[tipo].rebotes += p.rebotes;
            tipos[tipo].tapones += p.tapones;
            tipos[tipo].triples_intentados += p.triples_intentados;
            tipos[tipo].triples_anotados += p.triples_anotados;
          }
        }
        return tipos;
      }

      calcular_estadisticas_jugador_por_categoria(nombreJugador, categoria = 'puntuacion') {
        const jugadorNorm = norm(nombreJugador);
        const tipos = {};
        for (const p of this.partidos) {
          const enEquipo = p.jugadores_equipo.some(j => norm(j) === jugadorNorm);
          const enRivales = p.jugadores_rivales.some(j => norm(j) === jugadorNorm);
          if (!enEquipo && !enRivales) continue;
          if (jugadorNorm === 'eric' && !p.jugoEric) continue;
          const tipo = categoria === 'formato' ? p.formato : getPuntuacionCategoria(p);
          if (!(tipo in tipos)) tipos[tipo] = {
            partidos: 0, partidos_individuales: 0, victorias: 0, mas_menos_total: 0,
            puntos: 0, rebotes: 0, asistencias: 0,
            triples_intentados: 0, triples_anotados: 0
          };
          const datos = tipos[tipo];
          datos.partidos += 1;
          if (jugadorNorm !== 'eric') datos.partidos_individuales += 1;
          datos.victorias += enEquipo === p.resultado ? 1 : 0;
          datos.mas_menos_total += p.calcular_mas_menos() * (enEquipo ? 1 : -1);
          if (enEquipo && jugadorNorm === 'eric' && p.jugoEric) {
            datos.partidos_individuales += 1;
            datos.puntos += p.puntos;
            datos.rebotes += p.rebotes;
            datos.asistencias += p.asistencias;
            datos.triples_intentados += p.triples_intentados;
            datos.triples_anotados += p.triples_anotados;
          }
        }
        for (const datos of Object.values(tipos)) {
          const divisor = jugadorNorm === 'eric' ? Math.max(datos.partidos_individuales, 1) : datos.partidos;
          datos.win_rate = datos.victorias / datos.partidos * 100;
          datos.mas_menos_pp = datos.mas_menos_total / datos.partidos;
          datos.puntos_pp = datos.puntos / divisor;
          datos.rebotes_pp = datos.rebotes / divisor;
          datos.asistencias_pp = datos.asistencias / divisor;
        }
        return tipos;
      }

      calcular_estadisticas_jugador_por_tipo_de_partido(nombreJugador) {
        return this.calcular_estadisticas_jugador_por_categoria(nombreJugador, 'puntuacion');
      }

      calcular_estadisticas_jugador_por_formato(nombreJugador) {
        return this.calcular_estadisticas_jugador_por_categoria(nombreJugador, 'formato');
      }
      
      // Obtener todos los jugadores únicos
      obtener_todos_jugadores(){
        const jugadores = new Set();
        for(const p of this.partidos){
          for(const j of p.jugadores_equipo) jugadores.add(j);
          for(const j of p.jugadores_rivales) jugadores.add(j);
        }
        return Array.from(jugadores).sort();
      }
    }

    function equalSets(a,b){ if(a.size!==b.size) return false; for(const v of a) if(!b.has(v)) return false; return true; }
    const partidos = partidosRaw.map(p=> new Partido(p));

    function obtenerRegistrosDiaz(formato = 'Todos', puntuacion = 'Todos') {
      return estadisticasDiazRaw.map(registro => {
        const indice = partidosRaw.findIndex((partido, index) =>
          (partido.id !== null && partido.id !== undefined ? partido.id : index + 1) === registro.partido
        );
        const partidoRaw = indice >= 0 ? partidosRaw[indice] : null;
        const partido = indice >= 0 ? partidos[indice] : null;
        if (!partidoRaw || !partido) return null;
        if (formato !== 'Todos' && partido.formato !== formato) return null;
        if (puntuacion !== 'Todos' && getPuntuacionCategoria(partido) !== puntuacion) return null;
        const enEquipo = partidoRaw.jugadores_equipo.some(jugador => norm(jugador) === 'diaz');
        const enRivales = partidoRaw.jugadores_rivales.some(jugador => norm(jugador) === 'diaz');
        if (!enEquipo && !enRivales) return null;
        return { partido, registro, enEquipo };
      }).filter(Boolean);
    }

    function calcularEstadisticasDiaz(formato = 'Todos', puntuacion = 'Todos') {
      const registros = obtenerRegistrosDiaz(formato, puntuacion);
      const stats = {
        partidos_jugados: registros.length, victorias: 0, puntos_totales: 0,
        asistencias_totales: 0, rebotes_totales: 0, tapones_totales: 0,
        triples_intentados_totales: 0, triples_anotados_totales: 0, minutos_totales: 0,
        mas_menos_total: 0, valoracion_total: 0, contribucion_total: 0, puntos_equipo_total: 0
      };
      for (const { partido, registro, enEquipo } of registros) {
        const gano = enEquipo === partido.resultado;
        if (gano) stats.victorias++;
        const masMenos = partido.calcular_mas_menos() * (enEquipo ? 1 : -1);
        stats.mas_menos_total += masMenos;
        stats.puntos_equipo_total += enEquipo ? partido.puntos_totales : partido.puntos_rivales;
        stats.puntos_totales += registro.puntos;
        stats.asistencias_totales += registro.asistencias;
        stats.rebotes_totales += registro.rebotes;
        stats.tapones_totales += registro.tapones;
        stats.triples_intentados_totales += registro.triples_intentados;
        stats.triples_anotados_totales += registro.triples_anotados;
        stats.minutos_totales += registro.minutos;
        stats.valoracion_total += registro.puntos + registro.rebotes + registro.asistencias + registro.tapones - 3 * (registro.triples_intentados - registro.triples_anotados) + masMenos;
        stats.contribucion_total += registro.puntos + 2 * registro.asistencias;
      }
      const partidosJugados = Math.max(stats.partidos_jugados, 1);
      stats.win_rate = stats.partidos_jugados ? stats.victorias / stats.partidos_jugados * 100 : 0;
      stats.pct_triples = stats.triples_intentados_totales ? stats.triples_anotados_totales / stats.triples_intentados_totales * 100 : 0;
      stats.puntos_pp = stats.puntos_totales / partidosJugados;
      stats.rebotes_pp = stats.rebotes_totales / partidosJugados;
      stats.asistencias_pp = stats.asistencias_totales / partidosJugados;
      stats.tapones_pp = stats.tapones_totales / partidosJugados;
      stats.mas_menos_pp = stats.mas_menos_total / partidosJugados;
      stats.puntos_por_minuto = stats.minutos_totales ? stats.puntos_totales / stats.minutos_totales : 0;
      return stats;
    }

    function getPuntuacionCategoria(p) {
        const puntos = [p.puntos_totales, p.puntos_rivales];
        if (puntos.some(v => v >= 21 && v <= 23)) return 'A 21 puntos';
      if (puntos.some(v => v >= 11 && v <= 13)) return 'A 11 puntos';
        return 'Otros';
    }

    function getPartidosFiltrados(formato = 'Todos', puntuacion = 'Todos', jugador = '') {
        let filtrados = partidos;
        if (formato !== 'Todos') filtrados = filtrados.filter(p => p.formato === formato);
        if (puntuacion !== 'Todos') filtrados = filtrados.filter(p => getPuntuacionCategoria(p) === puntuacion);
        if (jugador) {
          const jugadorNorm = norm(jugador);
          filtrados = filtrados.filter(p => {
            if (jugadorNorm === 'eric' && !p.jugoEric) return false;
            return [...p.jugadores_equipo, ...p.jugadores_rivales].some(j => norm(j) === jugadorNorm);
          });
        }
        return filtrados;
    }

    function getPartidosContextoEstadisticas(formato = 'Todos', puntuacion = 'Todos', jugador = '') {
      return getPartidosFiltrados(formato, puntuacion, jugador || 'Eric');
    }

    function calcularHighlightsJugador(nombreJugador, formato = 'Todos', puntuacion = 'Todos') {
      const jugadorNorm = norm(nombreJugador);
      const registros = jugadorNorm === 'diaz'
        ? obtenerRegistrosDiaz(formato, puntuacion).map(({ partido, registro, enEquipo }) => ({
            partido,
            numero: registro.partido,
            enEquipo,
            puntos: registro.puntos,
            asistencias: registro.asistencias,
            rebotes: registro.rebotes,
            tapones: registro.tapones,
            triplesIntentados: registro.triples_intentados,
            triplesAnotados: registro.triples_anotados,
            puntosEquipo: enEquipo ? partido.puntos_totales : partido.puntos_rivales
          }))
        : getPartidosFiltrados(formato, puntuacion, nombreJugador).map(partido => ({
            partido,
            numero: partidos.indexOf(partido) + 1,
            enEquipo: partido.jugadores_equipo.some(jugador => norm(jugador) === jugadorNorm),
            puntos: partido.puntos,
            asistencias: partido.asistencias,
            rebotes: partido.rebotes,
            tapones: partido.tapones,
            triplesIntentados: partido.triples_intentados,
            triplesAnotados: partido.triples_anotados,
            puntosEquipo: partido.jugadores_equipo.some(jugador => norm(jugador) === jugadorNorm)
              ? partido.puntos_totales
              : partido.puntos_rivales
          }));

      const destacados = registros.map(registro => {
        const masMenos = registro.partido.calcular_mas_menos() * (registro.enEquipo ? 1 : -1);
        const valoracion = registro.puntos + registro.rebotes + registro.asistencias + registro.tapones
          - 3 * (registro.triplesIntentados - registro.triplesAnotados) + masMenos;
        const contribucion = registro.puntos + 2 * registro.asistencias;
        return {
          ...registro,
          valoracion,
          contribucion,
          contribucionPct: registro.puntosEquipo ? contribucion / registro.puntosEquipo * 100 : 0
        };
      });

      const mejor = (clave) => destacados.reduce((actual, registro) => {
        if (!actual) return registro;
        return registro[clave] > actual[clave] ? registro : actual;
      }, null);

      return [
        { label: 'Más puntos', clave: 'puntos', valor: registro => `${registro.puntos} pts` },
        { label: 'Más asistencias', clave: 'asistencias', valor: registro => `${registro.asistencias} ast` },
        { label: 'Más rebotes', clave: 'rebotes', valor: registro => `${registro.rebotes} reb` },
        { label: 'Más tapones', clave: 'tapones', valor: registro => `${registro.tapones} blk` },
        { label: 'Más triples anotados', clave: 'triplesAnotados', valor: registro => `${registro.triplesAnotados} tripl.` },
        { label: 'Mejor valoración', clave: 'valoracion', valor: registro => `${fmt1(registro.valoracion)}` },
        { label: 'Mejor contribución', clave: 'contribucion', valor: registro => `${fmt1(registro.contribucion)} (${fmt1(registro.contribucionPct)}%)` }
      ].map(destacado => ({ ...destacado, registro: mejor(destacado.clave) }));
    }

    const temporada = new Temporada(partidos);

    // Los perfiles individuales pueden sobrescribir este valor con su propiedad "equipo".
    const EQUIPO_POR_DEFECTO = 'Safa Sabadell';
    const ESCUDO_POR_DEFECTO = 'images/safa.png';
    const perfilesJugadores = {
      eric: {
        // Edita estos valores a mano cuando tengas los datos reales del jugador.
        nombreMostrado: 'Eric',
        equipo: 'Salesians Sabadell',
        escudoUrl: 'images/salesians.png',
        dorsal: '#12',
        posicion: 'AP',
        alturaCm: 187,
        pesoKg: 79,
        fechaNacimiento: '2004-10-31',
        fotoUrl: 'images/Eric.jpg',
        esJugadorPrincipal: true // activa el bloque de stats avanzadas de Eric
      },
      raset: { nombreMostrado: 'Raset', dorsal: '#0', posicion: 'ES', alturaCm: 181, pesoKg: 89, fechaNacimiento: '2004-09-23' },
      diaz: { nombreMostrado: 'Diaz', dorsal: '#25', posicion: 'AL', alturaCm: 183, pesoKg: 74, fechaNacimiento: '2004-11-16' },
      pep: { nombreMostrado: 'Pep', dorsal: '#13', posicion: 'ES', alturaCm: 176, pesoKg: 72, fechaNacimiento: '2004-02-11' },
      cavi: { nombreMostrado: 'Cavi', dorsal: '#5', posicion: 'AP', alturaCm: 190, pesoKg: 90, fechaNacimiento: '2004-07-21' },
      grinyo: { nombreMostrado: 'Grinyo', dorsal: '#3', posicion: 'P', alturaCm: 191, pesoKg: 73, fechaNacimiento: '2004-07-20' },
      moya: { nombreMostrado: 'Moya', dorsal: '#21', posicion: 'BA', alturaCm: 170, pesoKg: 68, fechaNacimiento: '2004-02-02' },
      batalla: { nombreMostrado: 'Batalla', dorsal: '#34', posicion: 'AL', alturaCm: 179, pesoKg: 59, fechaNacimiento: '2004-10-21' },
      jamo: { nombreMostrado: 'Jamo', dorsal: '#19', posicion: 'P', alturaCm: 198, pesoKg: 70, fechaNacimiento: '2004-08-02' },
      llongueras: { nombreMostrado: 'Llongueras', dorsal: '#15', posicion: 'BA', alturaCm: 173, pesoKg: 70, fechaNacimiento: '2004-11-02' },
      blasi: { nombreMostrado: 'Blasi', dorsal: '#28', posicion: 'ES', alturaCm: 175, pesoKg: 83, fechaNacimiento: '2004-04-02' },
      ot: { nombreMostrado: 'Ot', dorsal: '#69', posicion: 'AL', alturaCm: 188, pesoKg: 80, fechaNacimiento: '2006-10-02' },
      andreu: { nombreMostrado: 'Andreu', dorsal: '#30', posicion: 'ES', alturaCm: 175, pesoKg: 69, fechaNacimiento: '2005-04-20' },
      arnau: { nombreMostrado: 'Arnau', equipo: 'UB MiR', escudoUrl: 'images/ubmir.png', dorsal: '#10', posicion: 'ES', alturaCm: 176, pesoKg: 73, fechaNacimiento: '2004-01-20' },
      aleix: { nombreMostrado: 'Aleix', dorsal: '#4', posicion: 'BA', alturaCm: 178, pesoKg: 65, fechaNacimiento: '2005-04-30' },
      gomez: { nombreMostrado: 'Gomez', dorsal: '#24', posicion: 'AL', alturaCm: 185, pesoKg: 78, fechaNacimiento: '2004-10-31' },
      ert: { nombreMostrado: 'Ert', dorsal: '#68', posicion: 'AP', alturaCm: 188, pesoKg: 78, fechaNacimiento: '2004-06-28' }
    };

    function obtenerPerfil(nombre) {
      const rawKey = norm(nombre);
      const baseKey = rawKey.split('_')[0];
      const base = perfilesJugadores[rawKey] || perfilesJugadores[baseKey] || {};
      const nombreMostrado = base.nombreMostrado || nombre || 'Jugador';
      const fotoGenerica = `https://ui-avatars.com/api/?name=${encodeURIComponent((nombreMostrado || 'Jugador').split(/\s+/).slice(0, 2).join(' '))}&background=111&color=fff&size=400`;
      const fotoLocal = `images/${encodeURIComponent(nombreMostrado)}.jpg`;

      return {
        nombreMostrado,
        equipo: base.equipo || EQUIPO_POR_DEFECTO,
        escudoUrl: base.escudoUrl || ESCUDO_POR_DEFECTO,
        dorsal: base.dorsal || '#--',
        posicion: base.posicion || 'Jugador',
        alturaCm: base.alturaCm ?? null,
        pesoKg: base.pesoKg ?? null,
        fechaNacimiento: base.fechaNacimiento || null,
        fotoUrl: base.fotoUrl || fotoLocal,
        esJugadorPrincipal: !!base.esJugadorPrincipal
      };
    }

    function calcularEdad(fechaNacimientoISO) {
      if (!fechaNacimientoISO) return null;
      const fecha = new Date(fechaNacimientoISO);
      if (Number.isNaN(fecha.getTime())) return null;

      const hoy = new Date();
      let edad = hoy.getFullYear() - fecha.getFullYear();
      const mes = hoy.getMonth() - fecha.getMonth();
      if (mes < 0 || (mes === 0 && hoy.getDate() < fecha.getDate())) {
        edad--;
      }
      return edad;
    }

    let jugadorSeleccionadoActual = null;

    function valorVisible(valor) {
      return valor === null || valor === undefined || valor === '' || Number.isNaN(valor) ? '-' : valor;
    }

    // ==========================
    // Render UI
    // ==========================
    const el = (id)=> document.getElementById(id);

    function getFiltrosActivos(){
        return {
            formato: el('selFormato').value,
        puntuacion: el('selPuntuacion').value,
        jugador: el('perfilJugador').value
        };
    }

    function renderPartidos(formato = 'Todos', puntuacion = 'Todos', jugador = ''){
      const jugadorVisible = jugador || 'Eric';
      const f = getPartidosFiltrados(formato, puntuacion, jugadorVisible);
      const descripcion = [formato === 'Todos' ? 'todos los formatos' : formato, puntuacion === 'Todos' ? 'todas las puntuaciones' : puntuacion];
        el('infoFormato').textContent = `Hay un total de ${f.length} partidos de ${jugadorVisible} para ${descripcion[0]} y ${descripcion[1]}.`;
        const grid = el('gridPartidos'); grid.innerHTML = '';
        if(f.length===0){ grid.innerHTML = '<div class="sub">No hay partidos con estos filtros.</div>'; return; }
        f.forEach((p,i)=>{
            const d=document.createElement('div'); d.className='card';
            const mm = p.calcular_mas_menos();
            d.innerHTML = `
            <h3>Partido ${i+1} · ${p.formato}</h3>
            <div class="stat"><span>Resultado</span><span>${p.puntos_totales} - ${p.puntos_rivales} ${p.resultado ? '· <span class="chip">Victoria ✅</span>':'· <span class="chip">Derrota ❌</span>'}</span></div>
            <div class="stat"><span>Minutos</span><span>${p.minutos}</span></div>
            <div class="stat"><span>Estadísticas</span><span>${p.puntos} pts · ${p.asistencias} ast · ${p.rebotes} reb · ${p.tapones} blk</span></div>
            <div class="stat"><span>Triples</span><span>${p.triples_anotados}/${p.triples_intentados} (${fmt1(p.calcular_porcentaje_triples())}%)</span></div>
            <div class="stat"><span>+/-</span><span style="color:${mm>=0?'var(--ok)':'var(--bad)'}">${mm>=0?'+':''}${mm}</span></div>
            <div class="sub" style="margin-top:8px">Equipo: ${p.jugadores_equipo.map(j => playerLink(j)).join(', ')} · Rivales: ${p.jugadores_rivales.map(j => playerLink(j)).join(', ')}</div>
            `;
            grid.appendChild(d);
        });
}
    // -------------------------
    // Render de estadísticas filtradas por formato
    // -------------------------
    function renderTemporadaPorFormato(formato = 'Todos', puntuacion = 'Todos', jugador = ''){
    const partidosFiltrados = getPartidosContextoEstadisticas(formato, puntuacion, jugador);
    const temp = new Temporada(partidosFiltrados);
    const t = temp.calcular_estadisticas_totales();
    const pp = temp.estadisticas_por_partido();
    const av = temp.calcular_estadisticas_avanzadas();

    el('kpiPartidos').textContent = t.partidos;
    el('kpiPtosEquipo').textContent = t.puntos_totales;
    el('kpiPtosRiv').textContent = t.puntos_rivales;
    el('kpiWR').textContent = fmtPct(av.win_rate);

    const tot = el('totales'); tot.innerHTML = '';
    const addRow=(parent,label,val)=>{
        const r=document.createElement('div'); r.className='row'; r.innerHTML = `<div>${label}</div><div style="text-align:right" colspan="2">${val}</div>`; parent.appendChild(r);
    }
    addRow(tot,'Minutos', t.minutos);
    addRow(tot,'Puntos', t.puntos);
    addRow(tot,'Rebotes', t.rebotes);
    addRow(tot,'Asistencias', t.asistencias);
    addRow(tot,'Tapones', t.tapones);
    addRow(tot,'Triples', `${t.triples_anotados}/${t.triples_intentados}`);

    const ppDiv = el('porPartido'); ppDiv.innerHTML='';
    addRow(ppDiv,'Puntos equipo', pp.puntos_equipo_pp);
    addRow(ppDiv,'Puntos rivales', pp.puntos_rivales_pp);
    addRow(ppDiv,'Minutos', pp.minutos_pp);
    addRow(ppDiv,'Puntos', pp.puntos_pp);
    addRow(ppDiv,'Rebotes', pp.rebotes_pp);
    addRow(ppDiv,'Asistencias', pp.asistencias_pp);
    addRow(ppDiv,'Tapones', pp.tapones_pp);
    addRow(ppDiv,'Triples (i/a)', `${pp.triples_a_pp}/${pp.triples_i_pp} (${pp.pct_triples}%)`);

    const avDiv = el('avanzadas'); avDiv.innerHTML='';
    addRow(avDiv,'Valoración total', av.valoracion);
    addRow(avDiv,'Valoración por partido', fmt1(av.valoracion_por_partido));
    const contribPct = av.puntos_totales_equipo? ((av.contribucion/av.puntos_totales_equipo)*100):0;
    addRow(avDiv,'Contribución total', `${av.contribucion} (${fmt1(contribPct)}%)`);
    addRow(avDiv,'+/- total', av.mas_menos);
    addRow(avDiv,'Win rate', fmtPct(av.win_rate));
    addRow(avDiv,'Puntos por minuto', fmt1(av.puntos_por_minuto));
    addRow(avDiv,'Rebotes por minuto', fmt1(av.rebotes_por_minuto));
    addRow(avDiv,'Asistencias por minuto', fmt1(av.asistencias_por_minuto));
    addRow(avDiv,'Tapones por minuto', fmt1(av.tapones_por_minuto));
    const comp = document.createElement('div'); comp.className='sub';
    comp.textContent = `Compañeros más frecuentes: ${av.jugadores_equipo.join(', ')} · Rivales más frecuentes: ${av.jugadores_rivales.join(', ')}`;
    avDiv.appendChild(comp);

    const tipos = temp.calcular_estadisticas_por_tipo_de_partido();
    const tiposDiv = el('porTipoPartido');
    if (tiposDiv) {
      tiposDiv.innerHTML = '';
      const categorias = Object.keys(tipos);

      if (categorias.length === 0) {
        tiposDiv.innerHTML = '<div class="sub">Sin datos para este formato.</div>';
      } else {
        categorias.forEach(cat => {
          const data = tipos[cat];
          const ptsPP = (data.puntos / data.partidos).toFixed(1);
          const triplesPct = data.triples_intentados > 0 
            ? Math.round((data.triples_anotados / data.triples_intentados) * 100) 
            : 0;

          const block = document.createElement('div');
          block.style.cssText = 'padding: 8px 10px; border: 1px dashed #22314b; border-radius: 10px; margin-bottom: 8px; background: #0f1521;';
          block.innerHTML = `
            <div style="font-weight:600; color:var(--accent); margin-bottom:4px;">${cat} (${data.partidos} pj)</div>
            <div class="stat" style="font-size:12px;"><span>Puntos (tot / pp):</span><span>${data.puntos} (${ptsPP} pp)</span></div>
            <div class="stat" style="font-size:12px;"><span>Marcador global:</span><span>${data.puntos_totales} - ${data.puntos_rivales}</span></div>
            <div class="stat" style="font-size:12px;"><span>Reb / Ast / Tap:</span><span>${data.rebotes} / ${data.asistencias} / ${data.tapones}</span></div>
            <div class="stat" style="font-size:12px;"><span>Triples:</span><span>${data.triples_anotados}/${data.triples_intentados} (${triplesPct}%)</span></div>
          `;
          tiposDiv.appendChild(block);
        });
      }
    }
    }

    let metricaGraficoColectivas = 'masMenosTotal';

    function renderGraficoPerfil(nombreActual, temp, nombresComparacion = [], chartId = 'perfilChart', legendId = 'perfilChartLegend'){
    const chart = el(chartId);
    const legend = el(legendId);
    let puntos_totales = 0, asistencias_totales = 0, rebotes_totales = 0, tapones_totales = 0; 
    let triples_intentados_totales = 0, triples_anotados_totales = 0, minutos_totales = 0;

    const metricas = {
      masMenosTotal: { label: '+/- total', suffix: '', value: data => data.masMenos, decimals: 1 },
      winRate: { label: 'Win rate', suffix: '%', value: data => data.partidos ? data.victorias / data.partidos * 100 : 0, decimals: 1 },
      masMenosPP: { label: '+/- por partido', suffix: '', value: data => data.partidos ? data.masMenos / data.partidos : 0, decimals: 2 }
    };
    const metrica = metricas[metricaGraficoColectivas];
    const nombres = [nombreActual, ...nombresComparacion.filter(nombre => norm(nombre) !== norm(nombreActual))]
      .filter((nombre, index, arr) => arr.findIndex(item => norm(item) === norm(nombre)) === index);

    legend.innerHTML = '';
    chart.innerHTML = '';
    if (nombres.length === 0 || temp.partidos.length === 0) {
      chart.setAttribute('viewBox', '0 0 900 160');
      chart.innerHTML = '<text x="450" y="82" text-anchor="middle" fill="#91a3b0" font-size="13">No hay suficientes datos para dibujar la evolución.</text>';
      return;
    }
    if (chart.tagName !== 'svg') return;

    const colores = ['#4f9cff', '#39d98a', '#ffb454', '#ff6b6b', '#c792ea', '#61d4d4', '#f78cba', '#d7e36f', '#f28f6b', '#9db7ff'];
    const series = nombres.map((nombre, index) => {
      const datos = { masMenos: 0, victorias: 0, partidos: 0 };
      const puntos = temp.partidos.map((partido, partidoIndex) => {
        const enEquipo = partido.jugadores_equipo.some(j => norm(j) === norm(nombre));
        const enRivales = partido.jugadores_rivales.some(j => norm(j) === norm(nombre));
        if (!enEquipo && !enRivales) return null;
        datos.partidos++;
        datos.victorias += enEquipo === partido.resultado ? 1 : 0;
        datos.masMenos += partido.calcular_mas_menos() * (enEquipo ? 1 : -1);
        return { x: partidoIndex + 1, y: metrica.value(datos), partido: partidoIndex + 1 };
      }).filter(Boolean);
      return { nombre, color: colores[index % colores.length], puntos };
    });

    const width = 900, height = 320;
    const margin = { top: 18, right: 22, bottom: 42, left: 52 };
    const innerWidth = width - margin.left - margin.right;
    const innerHeight = height - margin.top - margin.bottom;
    const valores = series.flatMap(serie => serie.puntos.map(punto => punto.y));
    let min = Math.min(...valores), max = Math.max(...valores);
    if (min === max) { min -= 1; max += 1; }
    const padding = (max - min) * 0.1;
    min -= padding; max += padding;
    const x = partido => margin.left + ((partido - 1) / Math.max(temp.partidos.length - 1, 1)) * innerWidth;
    const y = valor => margin.top + (1 - (valor - min) / (max - min)) * innerHeight;
    const formatValue = valor => `${valor.toFixed(metrica.decimals)}${metrica.suffix}`;
    const ticks = 4;
    const grid = Array.from({ length: ticks + 1 }, (_, index) => {
      const valor = min + ((max - min) * index / ticks);
      const yPos = y(valor);
      return `<line x1="${margin.left}" y1="${yPos}" x2="${width - margin.right}" y2="${yPos}" stroke="#1e2d44" />
        <text x="${margin.left - 8}" y="${yPos + 4}" text-anchor="end" fill="#91a3b0" font-size="11">${formatValue(valor)}</text>`;
    }).join('');
    const paths = series.map((serie, index) => {
      const path = serie.puntos.map((punto, index) => `${index ? 'L' : 'M'} ${x(punto.x)} ${y(punto.y)}`).join(' ');
      const puntos = serie.puntos.map(punto => `<circle cx="${x(punto.x)}" cy="${y(punto.y)}" r="3.5" fill="${serie.color}"><title>${serie.nombre} · Partido ${punto.partido}: ${formatValue(punto.y)}</title></circle>`).join('');
      return `<path d="${path}" fill="none" stroke="${serie.color}" stroke-width="${index === 0 ? '3.5' : '2.5'}" stroke-linecap="round" stroke-linejoin="round" />${puntos}`;
    }).join('');
    const xLabels = [1, Math.ceil(temp.partidos.length / 2), temp.partidos.length]
      .filter((partido, index, arr) => arr.indexOf(partido) === index)
      .map(partido => `<text x="${x(partido)}" y="${height - 14}" text-anchor="middle" fill="#91a3b0" font-size="11">P${partido}</text>`).join('');
    chart.setAttribute('viewBox', `0 0 ${width} ${height}`);
    chart.innerHTML = `${grid}<line x1="${margin.left}" y1="${margin.top + innerHeight}" x2="${width - margin.right}" y2="${margin.top + innerHeight}" stroke="#34507c" />${paths}${xLabels}`;
    legend.innerHTML = series.map(serie => `<span class="chart-legend-item"><span class="chart-legend-swatch" style="background:${serie.color}"></span>${serie.nombre}</span>`).join('');
    }

    function renderColectivasPorFormato(formato = 'Todos', puntuacion = 'Todos', jugador = ''){
    const temp = new Temporada(getPartidosContextoEstadisticas(formato, puntuacion, jugador));
    const mmt = temp.calcular_mas_menos_total_jugadores();
    const mmpp = temp.calcular_mas_menos_por_partido_jugadores();
    const wr = temp.calcular_win_rate_total_de_jugadores();

    const list = (id, arr, fmtVal)=>{
        const c=el(id); c.innerHTML='';
        if(arr.length===0){ c.innerHTML='<div class="sub">(Sin datos suficientes)</div>'; return; }
        for(const item of arr){
        const r=document.createElement('div'); r.className='row';
        if(id==='listWR'){
            const [j, w, pj] = item; r.innerHTML = `<div>${playerLink(j)}</div><div style="text-align:right">${fmtPct(w)}</div><div style="text-align:right"><small>${pj} pj</small></div>`;
        }else{
            const [j, v] = item; r.innerHTML = `<div>${playerLink(j)}</div><div style="text-align:right">${v>=0?'+':''}${fmt1(v)}</div><div></div>`;
        }
        c.appendChild(r);
        }
    }
    list('listMasMenosTotal', mmt);
    list('listMasMenosPP', mmpp);
    list('listWR', wr);
    }

    function renderClutchPorFormato(formato = 'Todos', puntuacion = 'Todos', jugador = ''){
    const temp = new Temporada(getPartidosContextoEstadisticas(formato, puntuacion, jugador));
    const wr = temp.calcular_win_rate_clutch();
    const c=el('listWRClutch'); c.innerHTML='';
    if(wr.length===0){ c.innerHTML='<div class="sub">No hay partidos muy reñidos.</div>'; return; }
    for(const [j,w,pj] of wr){
        const r=document.createElement('div'); r.className='row';
        r.innerHTML = `<div>${playerLink(j)}</div><div style="text-align:right">${fmtPct(w)}</div><div style="text-align:right"><small>${pj} pj</small></div>`;
        c.appendChild(r);
    }
    }

    // ==========================
    // Estadísticas por jugador
    // ==========================
    const atributosJugadores = {
      Eric: {
        finalizacion: [['Tiro Cercano', 87], ['Bandeja en Carrera', 75]],
        tiro: [['Tiro de Media Distancia', 77], ['Triple', 76]],
        pase: [['Precisión de Pase', 89], ['Manejo de Balón', 83]],
        defensa: [['Defensa Interior', 80], ['Defensa Exterior', 68], ['Robo', 72], ['Tapón', 85]],
        rebote: [['Rebote Ofensivo', 81], ['Rebote Defensivo', 79]],
        fisico: [['Velocidad', 73], ['Agilidad', 70], ['Fuerza', 82]]
      },
      Diaz: {
        finalizacion: [['Tiro Cercano', 76], ['Bandeja en Carrera', 72]],
        tiro: [['Tiro de Media Distancia', 66], ['Triple', 63]],
        pase: [['Precisión de Pase', 83], ['Manejo de Balón', 71]],
        defensa: [['Defensa Interior', 76], ['Defensa Exterior', 84], ['Robo', 82], ['Tapón', 74]],
        rebote: [['Rebote Ofensivo', 87], ['Rebote Defensivo', 86]],
        fisico: [['Velocidad', 80], ['Agilidad', 78], ['Fuerza', 74]]
      },
      Jamo: {
        finalizacion: [['Tiro Cercano', 68], ['Bandeja en Carrera', 69]],
        tiro: [['Tiro de Media Distancia', 65], ['Triple', 78]],
        pase: [['Precisión de Pase', 76], ['Manejo de Balón', 61]],
        defensa: [['Defensa Interior', 81], ['Defensa Exterior', 71], ['Robo', 72], ['Tapón', 82]],
        rebote: [['Rebote Ofensivo', 67], ['Rebote Defensivo', 75]],
        fisico: [['Velocidad', 67], ['Agilidad', 67], ['Fuerza', 63]]
      },
      Ert: {
        finalizacion: [['Tiro Cercano', 83], ['Bandeja en Carrera', 70]],
        tiro: [['Tiro de Media Distancia', 71], ['Triple', 73]],
        pase: [['Precisión de Pase', 77], ['Manejo de Balón', 78]],
        defensa: [['Defensa Interior', 77], ['Defensa Exterior', 64], ['Robo', 65], ['Tapón', 74]],
        rebote: [['Rebote Ofensivo', 73], ['Rebote Defensivo', 70]],
        fisico: [['Velocidad', 72], ['Agilidad', 70], ['Fuerza', 79]]
      },
      Arnau: {
        finalizacion: [['Tiro Cercano', 78], ['Bandeja en Carrera', 92]],
        tiro: [['Tiro de Media Distancia', 78], ['Triple', 87]],
        pase: [['Precisión de Pase', 81], ['Manejo de Balón', 80]],
        defensa: [['Defensa Interior', 61], ['Defensa Exterior', 82], ['Robo', 75], ['Tapón', 64]],
        rebote: [['Rebote Ofensivo', 63], ['Rebote Defensivo', 73]],
        fisico: [['Velocidad', 79], ['Agilidad', 89], ['Fuerza', 68]]
      },
      Cavi: {
        finalizacion: [['Tiro Cercano', 66], ['Bandeja en Carrera', 59]],
        tiro: [['Tiro de Media Distancia', 63], ['Triple', 61]],
        pase: [['Precisión de Pase', 70], ['Manejo de Balón', 52]],
        defensa: [['Defensa Interior', 82], ['Defensa Exterior', 74], ['Robo', 71], ['Tapón', 70]],
        rebote: [['Rebote Ofensivo', 81], ['Rebote Defensivo', 88]],
        fisico: [['Velocidad', 78], ['Agilidad', 68], ['Fuerza', 84]]
      },
      Aleix: {
        finalizacion: [['Tiro Cercano', 84], ['Bandeja en Carrera', 86]],
        tiro: [['Tiro de Media Distancia', 75], ['Triple', 67]],
        pase: [['Precisión de Pase', 83], ['Manejo de Balón', 81]],
        defensa: [['Defensa Interior', 64], ['Defensa Exterior', 79], ['Robo', 60], ['Tapón', 51]],
        rebote: [['Rebote Ofensivo', 59], ['Rebote Defensivo', 68]],
        fisico: [['Velocidad', 85], ['Agilidad', 84], ['Fuerza', 62]]
      },
      Grinyo: {
        finalizacion: [['Tiro Cercano', 62], ['Bandeja en Carrera', 60]],
        tiro: [['Tiro de Media Distancia', 70], ['Triple', 63]],
        pase: [['Precisión de Pase', 70], ['Manejo de Balón', 49]],
        defensa: [['Defensa Interior', 71], ['Defensa Exterior', 76], ['Robo', 57], ['Tapón', 55]],
        rebote: [['Rebote Ofensivo', 61], ['Rebote Defensivo', 70]],
        fisico: [['Velocidad', 68], ['Agilidad', 80], ['Fuerza', 62]]
      },
      Llongueras: {
        finalizacion: [['Tiro Cercano', 76], ['Bandeja en Carrera', 72]],
        tiro: [['Tiro de Media Distancia', 65], ['Triple', 74]],
        pase: [['Precisión de Pase', 77], ['Manejo de Balón', 63]],
        defensa: [['Defensa Interior', 65], ['Defensa Exterior', 69], ['Robo', 68], ['Tapón', 53]],
        rebote: [['Rebote Ofensivo', 78], ['Rebote Defensivo', 67]],
        fisico: [['Velocidad', 81], ['Agilidad', 73], ['Fuerza', 75]]
      },
      Blasi: {
        finalizacion: [['Tiro Cercano', 77], ['Bandeja en Carrera', 68]],
        tiro: [['Tiro de Media Distancia', 64], ['Triple', 60]],
        pase: [['Precisión de Pase', 73], ['Manejo de Balón', 60]],
        defensa: [['Defensa Interior', 67], ['Defensa Exterior', 67], ['Robo', 73], ['Tapón', 58]],
        rebote: [['Rebote Ofensivo', 63], ['Rebote Defensivo', 71]],
        fisico: [['Velocidad', 75], ['Agilidad', 61], ['Fuerza', 78]]
      },
      Batalla: {
        finalizacion: [['Tiro Cercano', 61], ['Bandeja en Carrera', 68]],
        tiro: [['Tiro de Media Distancia', 60], ['Triple', 58]],
        pase: [['Precisión de Pase', 66], ['Manejo de Balón', 51]],
        defensa: [['Defensa Interior', 63], ['Defensa Exterior', 78], ['Robo', 75], ['Tapón', 67]],
        rebote: [['Rebote Ofensivo', 69], ['Rebote Defensivo', 62]],
        fisico: [['Velocidad', 67], ['Agilidad', 73], ['Fuerza', 49]]
      },
      Raset: {
        finalizacion: [['Tiro Cercano', 68], ['Bandeja en Carrera', 62]],
        tiro: [['Tiro de Media Distancia', 73], ['Triple', 81]],
        pase: [['Precisión de Pase', 72], ['Manejo de Balón', 61]],
        defensa: [['Defensa Interior', 62], ['Defensa Exterior', 80], ['Robo', 81], ['Tapón', 59]],
        rebote: [['Rebote Ofensivo', 57], ['Rebote Defensivo', 63]],
        fisico: [['Velocidad', 75], ['Agilidad', 66], ['Fuerza', 72]]
      },
      Pep: {
        finalizacion: [['Tiro Cercano', 59], ['Bandeja en Carrera', 61]],
        tiro: [['Tiro de Media Distancia', 58], ['Triple', 65]],
        pase: [['Precisión de Pase', 67], ['Manejo de Balón', 62]],
        defensa: [['Defensa Interior', 60], ['Defensa Exterior', 72], ['Robo', 73], ['Tapón', 60]],
        rebote: [['Rebote Ofensivo', 66], ['Rebote Defensivo', 64]],
        fisico: [['Velocidad', 75], ['Agilidad', 672], ['Fuerza', 65]]
      },
      Ot: {
        finalizacion: [['Tiro Cercano', 70], ['Bandeja en Carrera', 74]],
        tiro: [['Tiro de Media Distancia', 63], ['Triple', 59]],
        pase: [['Precisión de Pase', 68], ['Manejo de Balón', 63]],
        defensa: [['Defensa Interior', 72], ['Defensa Exterior', 74], ['Robo', 63], ['Tapón', 73]],
        rebote: [['Rebote Ofensivo', 71], ['Rebote Defensivo', 75]],
        fisico: [['Velocidad', 74], ['Agilidad', 70], ['Fuerza', 66]]
      },
      Gomez: {
        finalizacion: [['Tiro Cercano', 71], ['Bandeja en Carrera', 75]],
        tiro: [['Tiro de Media Distancia', 66], ['Triple', 74]],
        pase: [['Precisión de Pase', 69], ['Manejo de Balón', 72]],
        defensa: [['Defensa Interior', 73], ['Defensa Exterior', 74], ['Robo', 61], ['Tapón', 80]],
        rebote: [['Rebote Ofensivo', 62], ['Rebote Defensivo', 77]],
        fisico: [['Velocidad', 70], ['Agilidad', 76], ['Fuerza', 75]]
      },
      Moya: {
        finalizacion: [['Tiro Cercano', 58], ['Bandeja en Carrera', 60]],
        tiro: [['Tiro de Media Distancia', 59], ['Triple', 54]],
        pase: [['Precisión de Pase', 67], ['Manejo de Balón', 61]],
        defensa: [['Defensa Interior', 60], ['Defensa Exterior', 79], ['Robo', 79], ['Tapón', 61]],
        rebote: [['Rebote Ofensivo', 59], ['Rebote Defensivo', 55]],
        fisico: [['Velocidad', 76], ['Agilidad', 67], ['Fuerza', 79]]
      },
      Andreu: {
        finalizacion: [['Tiro Cercano', 66], ['Bandeja en Carrera', 63]],
        tiro: [['Tiro de Media Distancia', 70], ['Triple', 66]],
        pase: [['Precisión de Pase', 72], ['Manejo de Balón', 67]],
        defensa: [['Defensa Interior', 62], ['Defensa Exterior', 64], ['Robo', 64], ['Tapón', 57]],
        rebote: [['Rebote Ofensivo', 61], ['Rebote Defensivo', 63]],
        fisico: [['Velocidad', 68], ['Agilidad', 63], ['Fuerza', 71]]
      },
      Jamo_MOTM: {
        finalizacion: [['Tiro Cercano', 78], ['Bandeja en Carrera', 83]],
        tiro: [['Tiro de Media Distancia', 77], ['Triple', 95]],
        pase: [['Precisión de Pase', 88], ['Manejo de Balón', 83]],
        defensa: [['Defensa Interior', 90], ['Defensa Exterior', 79], ['Robo', 84], ['Tapón', 90]],
        rebote: [['Rebote Ofensivo', 78], ['Rebote Defensivo', 82]],
        fisico: [['Velocidad', 83], ['Agilidad', 91], ['Fuerza', 72]]
      },
      Eric_Record_Breaker: {
        finalizacion: [['Tiro Cercano', 91], ['Bandeja en Carrera', 87]],
        tiro: [['Tiro de Media Distancia', 85], ['Triple', 82]],
        pase: [['Precisión de Pase', 99], ['Manejo de Balón', 94]],
        defensa: [['Defensa Interior', 85], ['Defensa Exterior', 82], ['Robo', 79], ['Tapón', 89]],
        rebote: [['Rebote Ofensivo', 90], ['Rebote Defensivo', 85]],
        fisico: [['Velocidad', 81], ['Agilidad', 84], ['Fuerza', 84]]
      },
      Diaz_IF: {
        finalizacion: [['Tiro Cercano', 80], ['Bandeja en Carrera', 72]],
        tiro: [['Tiro de Media Distancia', 67], ['Triple', 72]],
        pase: [['Precisión de Pase', 84], ['Manejo de Balón', 76]],
        defensa: [['Defensa Interior', 78], ['Defensa Exterior', 85], ['Robo', 86], ['Tapón', 74]],
        rebote: [['Rebote Ofensivo', 88], ['Rebote Defensivo', 86]],
        fisico: [['Velocidad', 80], ['Agilidad', 80], ['Fuerza', 78]]
      },
      Aleix_IF: {
        finalizacion: [['Tiro Cercano', 86], ['Bandeja en Carrera', 88]],
        tiro: [['Tiro de Media Distancia', 81], ['Triple', 68]],
        pase: [['Precisión de Pase', 84], ['Manejo de Balón', 85]],
        defensa: [['Defensa Interior', 65], ['Defensa Exterior', 80], ['Robo', 65], ['Tapón', 65]],
        rebote: [['Rebote Ofensivo', 64], ['Rebote Defensivo', 75]],
        fisico: [['Velocidad', 86], ['Agilidad', 89], ['Fuerza', 64]]
      }, 
      Llongueras_Flashback: {
        finalizacion: [['Tiro Cercano', 89], ['Bandeja en Carrera', 88]],
        tiro: [['Tiro de Media Distancia', 80], ['Triple', 82]],
        pase: [['Precisión de Pase', 85], ['Manejo de Balón', 88]],
        defensa: [['Defensa Interior', 71], ['Defensa Exterior', 85], ['Robo', 86], ['Tapón', 72]],
        rebote: [['Rebote Ofensivo', 82], ['Rebote Defensivo', 84]],
        fisico: [['Velocidad', 89], ['Agilidad', 82], ['Fuerza', 89]]
      }, 
      Raset_Flashback: {
        finalizacion: [['Tiro Cercano', 80], ['Bandeja en Carrera', 76]],
        tiro: [['Tiro de Media Distancia', 84], ['Triple', 91]],
        pase: [['Precisión de Pase', 87], ['Manejo de Balón', 79]],
        defensa: [['Defensa Interior', 75], ['Defensa Exterior', 90], ['Robo', 89], ['Tapón', 76]],
        rebote: [['Rebote Ofensivo', 74], ['Rebote Defensivo', 73]],
        fisico: [['Velocidad', 88], ['Agilidad', 82], ['Fuerza', 79]]
      }
    };

    function populatePlayerDropdown(){
      const jugadores = temporada.obtener_todos_jugadores();
      const select = el('perfilJugador');
      select.innerHTML = '<option value="">Selecciona un jugador</option>';
      
      for(const jugador of jugadores){
        const option = document.createElement('option');
        option.value = jugador;
        option.textContent = jugador;
        select.appendChild(option);
      }
    }

    // Llamar a la función para poblar el dropdown al cargar la página
    window.populatePlayerDropdown = populatePlayerDropdown;

    function playerLink(nombre) {
      return `<button type="button" class="player-link" data-player="${nombre}">${nombre}</button>`;
    }

    function abrirPerfilJugador(nombre) {
      jugadorSeleccionadoActual = nombre;
      document.querySelector('[data-tab="tab-jugadores"]').click();
      el('vistaIndiceJugadores').hidden = true;
      el('vistaPerfilJugador').hidden = false;
      const { formato, puntuacion, jugador } = getFiltrosActivos();
      renderPerfilDetallado(nombre, formato, puntuacion);
      requestAnimationFrame(() => {
        el('vistaPerfilJugador').scrollIntoView({ behavior: 'smooth', block: 'start' });
      });
    }

    function renderPlayerStats(nombreJugador, formato = 'Todos', puntuacion = 'Todos'){
      const partidosFiltrados = getPartidosFiltrados(formato, puntuacion, nombreJugador);
      const temp = new Temporada(partidosFiltrados);
      const stats = temp.calcular_estadisticas_jugador(nombreJugador);
      
      const statsDiv = el('perfilJugadorStats');
      
      if(stats.partidos_jugados === 0){
        statsDiv.innerHTML = '<div class="sub">Este jugador no tiene partidos registrados en este formato.</div>';
        return;
      }

      const isEric = norm(nombreJugador) === 'eric';
      
      let html = `
        <div style="margin-top:8px; padding:12px; background:#0f1521; border:1px solid #22314b; border-radius:10px;">
          <div style="font-weight:bold; margin-bottom:8px;">${nombreJugador}</div>
          <div class="stat" style="font-size:12px; padding:4px 0;">
            <span>${plural(stats.partidos_jugados, 'Partido jugado', 'Partidos jugados')}:</span><span>${stats.partidos_jugados}</span>
          </div>
          <div class="stat" style="font-size:12px; padding:4px 0;">
            <span>Win rate:</span><span style="color:${stats.win_rate >= 50 ? 'var(--ok)' : 'var(--bad)'}">${fmtPct(stats.win_rate)}</span>
          </div>
          <div class="stat" style="font-size:12px; padding:4px 0;">
            <span>+/- total:</span><span style="color:${stats.mas_menos_total >= 0 ? 'var(--ok)' : 'var(--bad)'}">${stats.mas_menos_total >= 0 ? '+' : ''}${fmt1(stats.mas_menos_total)}</span>
          </div>
          <div class="stat" style="font-size:12px; padding:4px 0;">
            <span>+/- por partido:</span><span style="color:${stats.mas_menos_pp >= 0 ? 'var(--ok)' : 'var(--bad)'}">${stats.mas_menos_pp >= 0 ? '+' : ''}${fmt1(stats.mas_menos_pp)}</span>
          </div>`;

      if(isEric){
        html += `
          <div class="stat" style="font-size:12px; padding:4px 0;">
            <span>Puntos por partido:</span><span>${fmt1(stats.puntos_pp)}</span>
          </div>
          <div class="stat" style="font-size:12px; padding:4px 0;">
            <span>Rebotes por partido:</span><span>${fmt1(stats.rebotes_pp)}</span>
          </div>
          <div class="stat" style="font-size:12px; padding:4px 0;">
            <span>Asistencias por partido:</span><span>${fmt1(stats.asistencias_pp)}</span>
          </div>
          <div class="stat" style="font-size:12px; padding:4px 0;">
            <span>Triples:</span><span>${stats.triples_anotados_totales}/${stats.triples_intentados_totales} (${fmt1(stats.pct_triples)}%)</span>
          </div>`;
      }

      html += '</div>';
      statsDiv.innerHTML = html;
    }

    function activarPestanaSimulacion() {
      const tabSimBtn = document.querySelector('.tab[data-tab="tab-simulacion"]') || document.querySelector('[data-tab="tab-simulacion"]');
      if (tabSimBtn) {
        tabSimBtn.click();
      } else {
        document.querySelectorAll('.tab').forEach(b => b.classList.remove('active'));
        document.querySelectorAll('[id^="tab-"]').forEach(v => v.hidden = (v.id !== 'tab-simulacion'));
        document.querySelectorAll('.nav-link').forEach(item => item.classList.toggle('active', item.dataset.navTarget === 'tab-simulacion'));
      }
    }

    function renderIndiceJugadores(formato = 'Todos', puntuacion = 'Todos') {
      const partidosFiltrados = getPartidosFiltrados(formato, puntuacion);
      const temp = new Temporada(partidosFiltrados);
      let jugadores = temp.obtener_todos_jugadores();
      const grid = el('gridJugadores');
      const info = el('infoJugadores');

      if (!grid || !info) return;

      grid.innerHTML = '';
      info.textContent = `Mostrando ${jugadores.length} jugadores en ${formato === 'Todos' ? 'todos los formatos' : formato} y ${puntuacion === 'Todos' ? 'todas las puntuaciones' : puntuacion}.`;

      if (jugadores.length === 0) {
        grid.innerHTML = '<div class="sub">No hay jugadores registrados con estos filtros.</div>';
        return;
      }

      const statsPorJugador = new Map(jugadores.map(nombre => [nombre, temp.calcular_estadisticas_jugador(nombre)]));
      const orden = el('selOrdenJugadores')?.value || 'alfabetico';
      const umbralPartidos = Number(el('umbralPartidosJugadores')?.value);
      const umbralWinRate = Number(el('umbralWinRateJugadores')?.value);
      if (Number.isFinite(umbralPartidos) && umbralPartidos >= 0) {
        jugadores = jugadores.filter(nombre => statsPorJugador.get(nombre).partidos_jugados >= umbralPartidos);
      }
      if (Number.isFinite(umbralWinRate) && umbralWinRate >= 0) {
        jugadores = jugadores.filter(nombre => statsPorJugador.get(nombre).win_rate >= umbralWinRate);
      }
      const busqueda = norm(el('buscarJugador')?.value);
      if (busqueda) {
        jugadores = jugadores.filter(nombre => norm(nombre).includes(busqueda));
      }
      info.textContent = `Mostrando ${jugadores.length} jugadores en ${formato === 'Todos' ? 'todos los formatos' : formato} y ${puntuacion === 'Todos' ? 'todas las puntuaciones' : puntuacion}.`;
      if (jugadores.length === 0) {
        grid.innerHTML = '<div class="sub">No hay jugadores que cumplan este mínimo.</div>';
        return;
      }

      jugadores.sort((a, b) => {
        if (orden === 'partidosAsc' || orden === 'partidosDesc') {
          const diferencia = statsPorJugador.get(a).partidos_jugados - statsPorJugador.get(b).partidos_jugados;
          return orden === 'partidosAsc' ? diferencia : -diferencia;
        }
        if (orden === 'winRateAsc' || orden === 'winRateDesc') {
          const diferencia = statsPorJugador.get(a).win_rate - statsPorJugador.get(b).win_rate;
          return orden === 'winRateAsc' ? diferencia : -diferencia;
        }
        return a.localeCompare(b);
      });

      for (const nombre of jugadores) {
        const perfil = obtenerPerfil(nombre);
        const stats = statsPorJugador.get(nombre);
        const card = document.createElement('div');
        card.className = 'player-card';
        card.dataset.player = nombre;
        card.innerHTML = `
          <div class="player-card-header">
            <img class="player-avatar" src="${perfil.fotoUrl}" alt="${perfil.nombreMostrado}" onerror="this.onerror=null;this.src='https://ui-avatars.com/api/?name=${encodeURIComponent((perfil.nombreMostrado || nombre).substring(0, 2))}&background=111&color=fff&size=80';">
            <div>
              <h3 class="player-card-name">${perfil.nombreMostrado}</h3>
              <div class="player-card-meta">${valorVisible(perfil.dorsal)} · ${valorVisible(perfil.posicion)}</div>
            </div>
          </div>
          <div class="player-card-stats">
            <div class="player-card-stat">
              <span class="label">PJ</span>
              <span class="value">${stats.partidos_jugados}</span>
            </div>
            <div class="player-card-stat">
              <span class="label">Win %</span>
              <span class="value">${fmtPct(stats.win_rate)}</span>
            </div>
          </div>
        `;
        card.addEventListener('click', () => abrirPerfilJugador(nombre));
        grid.appendChild(card);
      }
    }

    function calcularCategoriasDiaz(formato, puntuacion, clave) {
      const categorias = {};
      for (const registro of obtenerRegistrosDiaz(formato, puntuacion)) {
        const tipo = clave === 'formato' ? registro.partido.formato : getPuntuacionCategoria(registro.partido);
        if (!categorias[tipo]) categorias[tipo] = { partidos: 0, victorias: 0, mas_menos_total: 0, puntos: 0, rebotes: 0, asistencias: 0, triples_intentados: 0, triples_anotados: 0 };
        const datos = categorias[tipo];
        const { partido, registro: statsDiaz, enEquipo } = registro;
        datos.partidos++;
        datos.victorias += enEquipo === partido.resultado ? 1 : 0;
        datos.mas_menos_total += partido.calcular_mas_menos() * (enEquipo ? 1 : -1);
        datos.puntos += statsDiaz.puntos;
        datos.rebotes += statsDiaz.rebotes;
        datos.asistencias += statsDiaz.asistencias;
        datos.triples_intentados += statsDiaz.triples_intentados;
        datos.triples_anotados += statsDiaz.triples_anotados;
      }
      for (const datos of Object.values(categorias)) {
        datos.win_rate = datos.victorias / datos.partidos * 100;
        datos.mas_menos_pp = datos.mas_menos_total / datos.partidos;
        datos.puntos_pp = datos.puntos / datos.partidos;
        datos.rebotes_pp = datos.rebotes / datos.partidos;
        datos.asistencias_pp = datos.asistencias / datos.partidos;
      }
      return categorias;
    }

    function renderPerfilDiaz(nombreJugador, formato, puntuacion, texto) {
      const stats = calcularEstadisticasDiaz(formato, puntuacion);
      const perfil = obtenerPerfil(nombreJugador);
      const tempGeneral = new Temporada(getPartidosFiltrados(formato, puntuacion, nombreJugador));
      const tempParaGrafica = new Temporada(getPartidosFiltrados(formato, puntuacion));
      const statsGeneral = tempGeneral.calcular_estadisticas_jugador(nombreJugador);
      const resumen = [
        ['Partidos jugados', statsGeneral.partidos_jugados],
        ['Partidos ganados', statsGeneral.victorias],
        ['Partidos perdidos', statsGeneral.partidos_jugados - statsGeneral.victorias],
        ['Win rate', fmtPct(statsGeneral.win_rate)]
      ];
      const categoryCards = categories => Object.entries(categories).map(([tipo, data]) => `
        <div class="type-card">
          <div class="title">${tipo}</div>
          <div class="detail"><span>${plural(data.partidos, 'Partido', 'Partidos')}</span><span>${data.partidos}</span></div>
          <div class="detail"><span>Win rate</span><span>${fmtPct(data.win_rate)}</span></div>
          <div class="detail"><span>+/- por partido</span><span>${data.mas_menos_pp >= 0 ? '+' : ''}${fmt1(data.mas_menos_pp)}</span></div>
          <div class="detail"><span>Puntos / part.</span><span>${fmt1(data.puntos_pp)}</span></div>
          <div class="detail"><span>Rebotes / part.</span><span>${fmt1(data.rebotes_pp)}</span></div>
          <div class="detail"><span>Asistencias / part.</span><span>${fmt1(data.asistencias_pp)}</span></div>
          <div class="detail"><span>Triples</span><span>${data.triples_anotados}/${data.triples_intentados} (${fmt1(data.triples_intentados ? data.triples_anotados / data.triples_intentados * 100 : 0)}%)</span></div>
        </div>`).join('');
      const categoriasFormato = calcularCategoriasDiaz(formato, puntuacion, 'formato');
      const categoriasPuntuacion = calcularCategoriasDiaz(formato, puntuacion, 'puntuacion');
      const categoryCardsGenerales = categories => Object.entries(categories).map(([tipo, data]) => `
        <div class="type-card">
          <div class="title">${tipo}</div>
          <div class="detail"><span>${plural(data.partidos, 'Partido', 'Partidos')}</span><span>${data.partidos}</span></div>
          <div class="detail"><span>Win rate</span><span>${fmtPct(data.win_rate)}</span></div>
          <div class="detail"><span>+/- total</span><span>${data.mas_menos_total >= 0 ? '+' : ''}${fmt1(data.mas_menos_total)}</span></div>
          <div class="detail"><span>+/- por partido</span><span>${data.mas_menos_pp >= 0 ? '+' : ''}${fmt1(data.mas_menos_pp)}</span></div>
        </div>`).join('');
      const categoriasFormatoGenerales = tempGeneral.calcular_estadisticas_jugador_por_formato(nombreJugador);
      const categoriasPuntuacionGenerales = tempGeneral.calcular_estadisticas_jugador_por_tipo_de_partido(nombreJugador);
      const clutchList = tempGeneral.calcular_win_rate_clutch();
      const clutchPlayer = clutchList.find(([jugador]) => norm(jugador) === norm(nombreJugador));
      const clutchValue = clutchPlayer ? fmtPct(clutchPlayer[1]) : 'Sin datos suficientes';

      texto.innerHTML = `
        <div class="diaz-profile-front player-profile-shell">
          <div class="player-hero-actions"><button type="button" class="secondary-btn" data-diaz-flip aria-pressed="false">Girar carta</button></div>
          <div class="player-summary-strip">
            ${resumen.map(([label, value]) => `<div class="player-summary-item"><div class="player-summary-label">${label}</div><div class="player-summary-value">${value}</div></div>`).join('')}
          </div>
          <div class="bio-grid">
            <div class="bio-item"><div class="bio-label">Altura</div><div class="bio-value">${valorVisible(perfil.alturaCm ? `${perfil.alturaCm} cm` : '-')}</div></div>
            <div class="bio-item"><div class="bio-label">Peso</div><div class="bio-value">${valorVisible(perfil.pesoKg ? `${perfil.pesoKg} kg` : '-')}</div></div>
            <div class="bio-item"><div class="bio-label">Edad</div><div class="bio-value">${valorVisible(calcularEdad(perfil.fechaNacimiento) === null ? '-' : `${calcularEdad(perfil.fechaNacimiento)} años`)}</div></div>
            <div class="bio-item"><div class="bio-label">Fecha de nacimiento</div><div class="bio-value">${valorVisible(perfil.fechaNacimiento || '-')}</div></div>
          </div>
          <div class="player-section">
            <h3>Impacto en el marcador</h3>
            <div class="stats-grid"><div class="stat-box"><div class="label">+/- total</div><div class="value" style="color:${statsGeneral.mas_menos_total >= 0 ? 'var(--ok)' : 'var(--bad)'}">${statsGeneral.mas_menos_total >= 0 ? '+' : ''}${fmt1(statsGeneral.mas_menos_total)}</div></div><div class="stat-box"><div class="label">+/- por partido</div><div class="value" style="color:${statsGeneral.mas_menos_pp >= 0 ? 'var(--ok)' : 'var(--bad)'}">${statsGeneral.mas_menos_pp >= 0 ? '+' : ''}${fmt1(statsGeneral.mas_menos_pp)}</div></div></div>
          </div>
          <div class="player-section">
            <h3>Rendimiento clutch</h3>
            <div class="stats-grid"><div class="stat-box"><div class="label">Win rate clutch</div><div class="value">${clutchValue}</div></div><div class="stat-box"><div class="label">Partidos clutch</div><div class="value">${clutchPlayer ? clutchPlayer[2] : statsGeneral.partidos_jugados < 5 ? 0 : 'Sin datos'}</div></div><div class="stat-box"><div class="label">Criterio</div><div class="value">Min. 5</div></div></div>
          </div>
          <div class="player-section"><h3>Desglose por formato</h3><div class="player-type-cards">${categoryCardsGenerales(categoriasFormatoGenerales) || '<div class="sub">Sin datos para este jugador.</div>'}</div></div>
          <div class="player-section"><h3>Desglose por tipo de partido</h3><div class="player-type-cards">${categoryCardsGenerales(categoriasPuntuacionGenerales) || '<div class="sub">Sin datos para este jugador.</div>'}</div></div>
          <div class="player-section collective-chart">
            <div class="collective-chart-header">
              <div>
                <h3>Evolución por partido</h3>
                <div class="sub">La línea destacada es ${perfil.nombreMostrado}. Puedes añadir jugadores para comparar.</div>
              </div>
              <div class="chart-switcher" role="group" aria-label="Métrica del gráfico">
                <button type="button" class="active" data-diaz-chart-metric="masMenosTotal">+/- total</button>
                <button type="button" data-diaz-chart-metric="masMenosPP">+/- por partido</button>
                <button type="button" data-diaz-chart-metric="winRate">Win rate</button>
              </div>
            </div>
            <div class="chart-player-picker">
              <label for="diazChartBuscarJugador">Comparar con otros jugadores</label>
              <input id="diazChartBuscarJugador" type="search" placeholder="Escribe un nombre para añadirlo" autocomplete="off">
              <div id="diazChartResultados" class="chart-player-results" hidden></div>
              <div id="diazChartSeleccionados" class="chart-player-selected-list"></div>
            </div>
            <div class="chart-scroll">
              <svg id="diazChart" role="img" aria-label="Evolución de estadísticas del perfil"></svg>
            </div>
            <div id="diazChartLegend" class="chart-legend"></div>
          </div>
        </div>
        <div class="diaz-profile-back player-profile-shell" hidden>
          <div class="player-hero-actions"><button type="button" class="secondary-btn" data-diaz-flip aria-pressed="true">Volver al perfil</button></div>
          <div class="stats-scope">Estadísticas individuales contabilizadas a partir del partido 146 del total (${partidosRaw.length}).</div>
          <div class="player-section"><h3>Estadísticas avanzadas</h3><div class="stats-grid">
            <div class="stat-box"><div class="label">Minutos</div><div class="value">${stats.minutos_totales}</div></div>
            <div class="stat-box"><div class="label">Valoración</div><div class="value">${fmt1(stats.valoracion_total)}</div></div>
            <div class="stat-box"><div class="label">Valoración por partido</div><div class="value">${fmt1(stats.valoracion_total / Math.max(stats.partidos_jugados, 1))}</div></div>
            <div class="stat-box"><div class="label">Puntos totales</div><div class="value">${stats.puntos_totales}</div></div>
            <div class="stat-box"><div class="label">Puntos por partido</div><div class="value">${fmt1(stats.puntos_pp)}</div></div>
            <div class="stat-box"><div class="label">Rebotes por partido</div><div class="value">${fmt1(stats.rebotes_pp)}</div></div>
            <div class="stat-box"><div class="label">Asistencias por partido</div><div class="value">${fmt1(stats.asistencias_pp)}</div></div>
            <div class="stat-box"><div class="label">Triples</div><div class="value">${stats.triples_anotados_totales}/${stats.triples_intentados_totales} (${fmt1(stats.pct_triples)}%)</div></div>
            <div class="stat-box"><div class="label">Tapones</div><div class="value">${stats.tapones_totales}</div></div>
          </div></div>
          <div class="player-section"><h3>Desglose por formato</h3><div class="player-type-cards">${categoryCards(categoriasFormato) || '<div class="sub">Sin datos para este jugador.</div>'}</div></div>
          <div class="player-section"><h3>Desglose por tipo de partido</h3><div class="player-type-cards">${categoryCards(categoriasPuntuacion) || '<div class="sub">Sin datos para este jugador.</div>'}</div></div>
        </div>`;
      const buttons = texto.querySelectorAll('[data-diaz-flip]');
      const front = texto.querySelector('.diaz-profile-front');
      const back = texto.querySelector('.diaz-profile-back');
      buttons.forEach(button => button.addEventListener('click', () => {
        const mostrandoStats = back.hidden;
        front.hidden = mostrandoStats;
        back.hidden = !mostrandoStats;
        buttons.forEach(item => {
          item.textContent = mostrandoStats ? 'Volver al perfil' : 'Girar carta';
          item.setAttribute('aria-pressed', String(mostrandoStats));
        });
      }));
      const chartSearch = el('diazChartBuscarJugador');
      const chartResults = el('diazChartResultados');
      const chartSelected = el('diazChartSeleccionados');
      const jugadoresDisponibles = tempParaGrafica.obtener_todos_jugadores()
        .filter(jugador => norm(jugador) !== norm(nombreJugador));
      const seleccionados = [];
      const renderPerfilChart = () => renderGraficoPerfil(nombreJugador, tempParaGrafica, seleccionados, 'diazChart', 'diazChartLegend');
      const renderComparador = () => {
        const query = norm(chartSearch.value);
        const resultados = jugadoresDisponibles.filter(jugador => query && norm(jugador).includes(query) && !seleccionados.some(item => norm(item) === norm(jugador)));
        chartResults.innerHTML = resultados.length
          ? resultados.map(jugador => `<button type="button" class="chart-player-option" data-diaz-add-player="${jugador}">${jugador}<span>+</span></button>`).join('')
          : '';
        chartResults.hidden = resultados.length === 0;
        chartSelected.innerHTML = seleccionados.map(jugador => `<span class="chart-player-selected">${jugador}<button type="button" aria-label="Quitar ${jugador}" data-diaz-remove-player="${jugador}">×</button></span>`).join('');
      };
      chartSearch.addEventListener('input', renderComparador);
      chartResults.addEventListener('click', event => {
        const option = event.target.closest('[data-diaz-add-player]');
        if (!option) return;
        seleccionados.push(option.dataset.diazAddPlayer);
        chartSearch.value = '';
        renderComparador();
        renderPerfilChart();
      });
      chartSelected.addEventListener('click', event => {
        const remove = event.target.closest('[data-diaz-remove-player]');
        if (!remove) return;
        const index = seleccionados.findIndex(jugador => jugador === remove.dataset.diazRemovePlayer);
        if (index !== -1) seleccionados.splice(index, 1);
        renderComparador();
        renderPerfilChart();
      });
      document.querySelectorAll('[data-diaz-chart-metric]').forEach(chartButton => {
        chartButton.addEventListener('click', () => {
          metricaGraficoColectivas = chartButton.dataset.diazChartMetric;
          document.querySelectorAll('[data-diaz-chart-metric]').forEach(item => item.classList.toggle('active', item === chartButton));
          renderPerfilChart();
        });
      });
      renderPerfilChart();
    }

    function renderPerfilDetallado(nombreJugador, formato = 'Todos', puntuacion = 'Todos') {
      metricaGraficoColectivas = 'masMenosTotal';
      const perfil = obtenerPerfil(nombreJugador);
      const partidosFiltrados = getPartidosFiltrados(formato, puntuacion, nombreJugador);
      const partidosParaGrafica = getPartidosFiltrados(formato, puntuacion, nombreJugador);
      const temp = new Temporada(partidosFiltrados);
      const tempParaGrafica = new Temporada(partidosParaGrafica);
      const esDiaz = norm(nombreJugador) === 'diaz';
      const statsGenerales = temp.calcular_estadisticas_jugador(nombreJugador);
      const stats = esDiaz ? calcularEstadisticasDiaz(formato, puntuacion) : statsGenerales;
      const hero = el('perfilHero');
      const texto = el('perfilTexto');

      if (!hero || !texto) return;

      const edad = calcularEdad(perfil.fechaNacimiento);
      const franquicia = valorVisible(perfil.equipo);
      const dorsal = valorVisible(perfil.dorsal);
      const posicion = valorVisible(perfil.posicion);
      const edadTexto = edad === null ? '-' : `${edad} años`;
      const filtrosPerfil = [
        formato !== 'Todos' ? formato : '',
        puntuacion !== 'Todos' ? puntuacion : ''
      ].filter(Boolean);
      const filtroPerfilTexto = filtrosPerfil.length ? filtrosPerfil.join(' · ') : 'Todos los partidos';
      const metrics = perfil.esJugadorPrincipal
        ? [
            { label: 'Puntos / part.', value: fmt1(stats.puntos_pp) },
            { label: 'Rebotes / part.', value: fmt1(stats.rebotes_pp) },
            { label: 'Asistencias / part.', value: fmt1(stats.asistencias_pp) },
            { label: '% triples', value: `${fmt1(stats.pct_triples)}%` }
          ]
        : [
            { label: plural(statsGenerales.partidos_jugados, 'Partido jugado', 'Partidos jugados'), value: statsGenerales.partidos_jugados },
            { label: plural(statsGenerales.victorias, 'Partido ganado', 'Partidos ganados'), value: statsGenerales.victorias },
            { label: plural(statsGenerales.partidos_jugados - statsGenerales.victorias, 'Partido perdido', 'Partidos perdidos'), value: statsGenerales.partidos_jugados - statsGenerales.victorias },
            { label: 'Win rate', value: fmtPct(statsGenerales.win_rate) },
          ];

      hero.innerHTML = `
        <div class="player-filter-badge" title="${filtroPerfilTexto}">${filtroPerfilTexto}</div>
        <img class="player-main-photo" src="${perfil.fotoUrl}" alt="${perfil.nombreMostrado}" onerror="this.onerror=null;this.src='https://ui-avatars.com/api/?name=${encodeURIComponent((perfil.nombreMostrado || nombreJugador).split(/\s+/).slice(0,2).join(' '))}&background=111&color=fff&size=400';">
        <div class="player-logo">
          ${perfil.escudoUrl ? `<img src="${perfil.escudoUrl}" alt="${franquicia}" onerror="this.onerror=null;this.src='https://via.placeholder.com/80x80?text=🏀';">` : '🏀'}
        </div>
        <div class="player-hero-copy">
          <div class="player-hero-meta">${franquicia} | ${dorsal} | ${posicion}</div>
          <h2 class="player-hero-name">${perfil.nombreMostrado}</h2>
        </div>
        ${perfil.esJugadorPrincipal || esDiaz ? '<button type="button" class="profile-highlights-button" data-profile-highlights>Highlights</button>' : ''}
      `;

      const clutchList = temp.calcular_win_rate_clutch();
      const clutchPlayer = clutchList.find(([jugador]) => norm(jugador) === norm(nombreJugador));
      const clutchValue = clutchPlayer ? fmtPct(clutchPlayer[1]) : 'Sin datos suficientes';
      const rachas = temp.calcular_rachas_jugador(nombreJugador);
      const perfilEquipo = temp.calcular_perfil_equipo(nombreJugador);
      const registrosDiaz = esDiaz ? obtenerRegistrosDiaz(formato, puntuacion) : [];
      const partidosDiaz = registrosDiaz.map(({ registro }) => registro.partido);
      const diazAlcanceTexto = partidosDiaz.length === 0
        ? 'ningún partido con este filtro'
        : partidosDiaz.length === 1
          ? `el partido ${partidosDiaz[0]} del total (${partidosRaw.length})`
          : `los partidos ${partidosDiaz[0]} a ${partidosDiaz[partidosDiaz.length - 1]} del total (${partidosRaw.length})`;

      const bioGrid = [
        ['Altura', perfil.alturaCm ? `${perfil.alturaCm} cm` : '-'],
        ['Peso', perfil.pesoKg ? `${perfil.pesoKg} kg` : '-'],
        ['Edad', edadTexto],
        ['Fecha de nacimiento', perfil.fechaNacimiento ? perfil.fechaNacimiento : '-']
      ];

      let generalHtml = `
        <div class="player-summary-strip">
          ${metrics.map(item => `<div class="player-summary-item"><div class="player-summary-label">${item.label}</div><div class="player-summary-value">${item.value}</div></div>`).join('')}
        </div>
        <div class="bio-grid">
          ${bioGrid.map(([label, value]) => `<div class="bio-item"><div class="bio-label">${label}</div><div class="bio-value">${valorVisible(value)}</div></div>`).join('')}
        </div>
        ${perfil.esJugadorPrincipal ? `<div class="player-section">
          <h3>General</h3>
          <div class="stats-grid">
            <div class="stat-box"><div class="label">${plural(statsGenerales.partidos_jugados, 'Partido jugado', 'Partidos jugados')}</div><div class="value">${statsGenerales.partidos_jugados}</div></div>
            <div class="stat-box"><div class="label">${plural(statsGenerales.victorias, 'Partido ganado', 'Partidos ganados')}</div><div class="value">${statsGenerales.victorias}</div></div>
            <div class="stat-box"><div class="label">Win rate</div><div class="value" style="color:${statsGenerales.win_rate >= 50 ? 'var(--ok)' : 'var(--bad)'}">${fmtPct(statsGenerales.win_rate)}</div></div>
          </div>
        </div>` : ''}
        <div class="player-section">
          <h3>Impacto en el marcador</h3>
          <div class="stats-grid">
            <div class="stat-box"><div class="label">+/- total</div><div class="value" style="color:${statsGenerales.mas_menos_total >= 0 ? 'var(--ok)' : 'var(--bad)'}">${statsGenerales.mas_menos_total >= 0 ? '+' : ''}${fmt1(statsGenerales.mas_menos_total)}</div></div>
            <div class="stat-box"><div class="label">+/- por partido</div><div class="value" style="color:${statsGenerales.mas_menos_pp >= 0 ? 'var(--ok)' : 'var(--bad)'}">${statsGenerales.mas_menos_pp >= 0 ? '+' : ''}${fmt1(statsGenerales.mas_menos_pp)}</div></div>
          </div>
        </div>
        <div class="player-section">
          <h3>Rendimiento clutch</h3>
          <div class="stats-grid">
            <div class="stat-box"><div class="label">Win rate clutch</div><div class="value">${clutchValue}</div></div>
            <div class="stat-box"><div class="label">Partidos clutch</div><div class="value">${clutchPlayer ? clutchPlayer[2] : statsGenerales.partidos_jugados < 5 ? 0 : 'Sin datos'}</div></div>
            <div class="stat-box"><div class="label">Criterio</div><div class="value">Min. 5</div></div>
          </div>
        </div>
        <div class="player-section">
          <h3>Rachas</h3>
          <div class="streak-grid">
            <div class="streak-box wins"><div class="label">Racha de victorias</div><div class="value">${rachas.rachaVictorias} partidos</div></div>
            <div class="streak-box losses"><div class="label">Racha de derrotas</div><div class="value">${rachas.rachaDerrotas} partidos</div></div>
            <div class="streak-box current"><div class="label">Racha vigente</div><div class="value">${rachas.actual ? `${rachas.actual} ${rachas.tipoActual === 'victorias' ? plural(rachas.actual, 'victoria', 'victorias') : plural(rachas.actual, 'derrota', 'derrotas')}` : 'Sin partidos'}</div></div>
          </div>
        </div>
      `;

      if (perfil.esJugadorPrincipal || esDiaz) {
        generalHtml += `
          <div class="player-section">
            <h3>Estadísticas avanzadas${esDiaz ? ` <span style="font-size:12px;color:var(--muted);font-weight:400;letter-spacing:0;">(Diaz: ${stats.partidos_jugados} partidos contabilizados, ${diazAlcanceTexto})</span>` : ''}</h3>
            <div class="stats-grid">
              <div class="stat-box"><div class="label">Minutos</div><div class="value">${stats.minutos_totales}</div></div>
              <div class="stat-box"><div class="label">Valoración</div><div class="value">${fmt1(stats.valoracion_total)}</div></div>
              <div class="stat-box"><div class="label">Valoración por partido</div><div class="value">${fmt1(stats.valoracion_total / Math.max(stats.partidos_jugados, 1))}</div></div>
              <div class="stat-box"><div class="label">Contribución</div><div class="value">${fmt1(stats.contribucion_total)} (${fmt1(stats.puntos_equipo_total ? stats.contribucion_total / stats.puntos_equipo_total * 100 : 0)}%)</div></div>
              ${esDiaz ? `
                <div class="stat-box"><div class="label">Puntos por partido</div><div class="value">${fmt1(stats.puntos_pp)}</div></div>
                <div class="stat-box"><div class="label">Rebotes por partido</div><div class="value">${fmt1(stats.rebotes_pp)}</div></div>
                <div class="stat-box"><div class="label">Asistencias por partido</div><div class="value">${fmt1(stats.asistencias_pp)}</div></div>
                <div class="stat-box"><div class="label">Porcentaje de triples</div><div class="value">${fmt1(stats.pct_triples)}%</div></div>
              ` : ''}
              <div class="stat-box"><div class="label">Puntos totales</div><div class="value">${stats.puntos_totales}</div></div>
              <div class="stat-box"><div class="label">Rebotes</div><div class="value">${stats.rebotes_totales}</div></div>
              <div class="stat-box"><div class="label">Asistencias</div><div class="value">${stats.asistencias_totales}</div></div>
              <div class="stat-box"><div class="label">Triples anotados</div><div class="value">${stats.triples_anotados_totales}</div></div>
              <div class="stat-box"><div class="label">Triples intentados</div><div class="value">${stats.triples_intentados_totales}</div></div>
              <div class="stat-box"><div class="label">Tapones</div><div class="value">${stats.tapones_totales}</div></div>
              <div class="stat-box"><div class="label">Tapones por partido</div><div class="value">${fmt1(stats.tapones_pp)}</div></div>
              <div class="stat-box"><div class="label">Puntos por minuto</div><div class="value">${fmt1(stats.puntos_por_minuto)}</div></div>
            </div>
          </div>
        `;
      }

      const renderCategoryCards = (categoryStats, includeIndividualStats) => Object.entries(categoryStats).map(([tipo, data]) => `
        <div class="type-card">
          <div class="title">${tipo}</div>
          <div class="detail"><span>${plural(data.partidos, 'Partido', 'Partidos')}</span><span>${data.partidos}</span></div>
          <div class="detail"><span>Win rate</span><span>${fmtPct(data.win_rate)}</span></div>
          <div class="detail"><span>+/- total</span><span>${data.mas_menos_total >= 0 ? '+' : ''}${fmt1(data.mas_menos_total)}</span></div>
          <div class="detail"><span>+/- por partido</span><span>${data.mas_menos_pp >= 0 ? '+' : ''}${fmt1(data.mas_menos_pp)}</span></div>
          ${includeIndividualStats ? `
            <div class="detail"><span>Puntos / part.</span><span>${fmt1(data.puntos_pp)}</span></div>
            <div class="detail"><span>Rebotes / part.</span><span>${fmt1(data.rebotes_pp)}</span></div>
            <div class="detail"><span>Asistencias / part.</span><span>${fmt1(data.asistencias_pp)}</span></div>
            <div class="detail"><span>Triples</span><span>${data.triples_anotados}/${data.triples_intentados} (${fmt1(data.triples_intentados ? data.triples_anotados / data.triples_intentados * 100 : 0)}%)</span></div>` : ''}
        </div>`).join('');
      const tipoStats = temp.calcular_estadisticas_jugador_por_tipo_de_partido(nombreJugador);
      const orderedTipoStats = Object.fromEntries(['A 11 puntos', 'A 21 puntos', 'Otros'].filter(tipo => tipo in tipoStats).map(tipo => [tipo, tipoStats[tipo]]));
      const tipoCards = renderCategoryCards(orderedTipoStats, perfil.esJugadorPrincipal);
      const formatoStats = temp.calcular_estadisticas_jugador_por_formato(nombreJugador);
      const formatoOrdenado = Object.fromEntries(['2vs2', '3vs3', '4vs4', '5vs5'].filter(tipo => tipo in formatoStats).map(tipo => [tipo, formatoStats[tipo]]));
      const formatoCards = renderCategoryCards(formatoOrdenado, perfil.esJugadorPrincipal);
      const teamProfileCards = [
        ['ally', 'Aliado', perfilEquipo.aliado],
        ['burden', 'Lastre', perfilEquipo.lastre],
        ['bully', 'Víctima', perfilEquipo.abuson],
        ['nemesis', 'Némesis', perfilEquipo.nemesis]
      ].map(([clase, titulo, dato]) => `
        <div class="team-profile-card ${clase}">
          <div class="title">${titulo}</div>
          ${dato ? `<div class="player">${dato.nombre}</div><div class="detail">${fmtPct(dato.win_rate)} en ${dato.partidos} ${plural(dato.partidos, 'partido', 'partidos')}</div>` : '<div class="detail">Sin datos suficientes</div>'}
        </div>`).join('');
      const atributos = atributosJugadores[nombreJugador];
      const attributeGroups = atributos ? [
        ['finalizacion', 'Finalización', atributos.finalizacion],
        ['tiro', 'Tiro', atributos.tiro],
        ['pase', 'Creación de juego', atributos.pase],
        ['defensa', 'Defensa', atributos.defensa],
        ['rebote', 'Rebote', atributos.rebote],
        ['fisico', 'Físico', atributos.fisico]
      ].map(([clase, titulo, items]) => `
        <div class="type-card attribute-group attribute-group-${clase}">
          <div class="title">${titulo}</div>
          ${items.map(([label, value]) => `
            <div class="attribute-row">
              <div class="attribute-label"><span>${label}</span><strong>${value}</strong></div>
              <div class="attribute-bar" role="progressbar" aria-label="${label}" aria-valuemin="0" aria-valuemax="100" aria-valuenow="${value}"><span style="width:${value}%"></span></div>
            </div>`).join('')}
        </div>`).join('') : '<div class="sub">Sin atributos individuales disponibles.</div>';
      generalHtml += `
        <div class="player-section">
          <h3>Desglose por formato</h3>
          <div class="player-type-cards">${formatoCards || '<div class="sub">Sin datos para este jugador.</div>'}</div>
        </div>
        <div class="player-section">
          <h3>Desglose por tipo de partido</h3>
          <div class="player-type-cards">${tipoCards || '<div class="sub">Sin datos para este jugador.</div>'}</div>
        </div>
        <div class="player-section collective-chart">
          <div class="collective-chart-header">
            <div>
              <h3>Evolución por partido</h3>
              <div class="sub">La línea destacada es ${perfil.nombreMostrado}. Puedes añadir jugadores para comparar.</div>
            </div>
            <div class="chart-switcher" role="group" aria-label="Métrica del gráfico">
              <button type="button" class="active" data-profile-chart-metric="masMenosTotal">+/- total</button>
              <button type="button" data-profile-chart-metric="masMenosPP">+/- por partido</button>
              <button type="button" data-profile-chart-metric="winRate">Win rate</button>
            </div>
          </div>
          <div class="chart-player-picker">
            <label for="perfilChartBuscarJugador">Comparar con otros jugadores</label>
            <input id="perfilChartBuscarJugador" type="search" placeholder="Escribe un nombre para añadirlo" autocomplete="off">
            <div id="perfilChartResultados" class="chart-player-results" hidden></div>
            <div id="perfilChartSeleccionados" class="chart-player-selected-list"></div>
          </div>
          <div class="chart-scroll">
            <svg id="perfilChart" role="img" aria-label="Evolución de estadísticas del perfil"></svg>
          </div>
          <div id="perfilChartLegend" class="chart-legend"></div>
        </div>
        <div class="player-section">
          <h3>Perfil de equipo</h3>
          <div class="sub" style="margin-bottom:12px">Compañeros y rivales con mejor o peor porcentaje de victorias en los partidos filtrados (mínimo de 5 partidos).</div>
          <div class="team-profile-grid">${teamProfileCards}</div>
        </div>
        <div class="player-section">
          <h3>Atributos individuales</h3>
          <div class="player-type-cards">${attributeGroups}</div>
        </div>`;

      if (perfil.esJugadorPrincipal || esDiaz) {
        const highlights = calcularHighlightsJugador(nombreJugador, formato, puntuacion);
        const highlightsCards = highlights.map(highlight => {
          const registro = highlight.registro;
          return `<div class="highlight-card">
            <div class="highlight-label">${highlight.label}</div>
            ${registro ? `<div class="highlight-value">${highlight.valor(registro)}</div><div class="highlight-match">Partido ${registro.numero} · ${registro.partido.formato} · ${registro.partido.puntos_totales}-${registro.partido.puntos_rivales}</div>` : '<div class="highlight-empty">Sin datos con estos filtros</div>'}
          </div>`;
        }).join('');
        generalHtml = `<div class="profile-details-view" data-profile-details>${generalHtml}</div>
          <div class="profile-highlights-view" data-profile-highlights-view hidden>
            <div class="highlights-header"><div><h3>Highlights de ${perfil.nombreMostrado}</h3><div class="sub">Mejor registro en ${filtroPerfilTexto.toLowerCase()}.</div></div></div>
            <div class="highlights-grid">${highlightsCards}</div>
          </div>`;
      }

      texto.innerHTML = generalHtml;
      const highlightsButton = hero.querySelector('[data-profile-highlights]');
      const detailsView = texto.querySelector('[data-profile-details]');
      const highlightsView = texto.querySelector('[data-profile-highlights-view]');
      const toggleHighlights = mostrar => {
        if (!detailsView || !highlightsView) return;
        detailsView.hidden = mostrar;
        highlightsView.hidden = !mostrar;
        highlightsButton?.classList.toggle('active', mostrar);
        highlightsButton?.setAttribute('aria-pressed', String(mostrar));
      };
      highlightsButton?.addEventListener('click', () => toggleHighlights(highlightsView.hidden));
      const chartSearch = el('perfilChartBuscarJugador');
      const chartResults = el('perfilChartResultados');
      const chartSelected = el('perfilChartSeleccionados');
      const jugadoresDisponibles = tempParaGrafica.obtener_todos_jugadores()
        .filter(jugador => norm(jugador) !== norm(nombreJugador));
      const seleccionados = [];
      const renderPerfilChart = () => renderGraficoPerfil(nombreJugador, tempParaGrafica, seleccionados);
      const renderComparador = () => {
        const query = norm(chartSearch.value);
        const resultados = jugadoresDisponibles.filter(jugador => query && norm(jugador).includes(query) && !seleccionados.some(item => norm(item) === norm(jugador)));
        chartResults.innerHTML = resultados.length
          ? resultados.map(jugador => `<button type="button" class="chart-player-option" data-add-player="${jugador}">${jugador}<span>+</span></button>`).join('')
          : '';
        chartResults.hidden = resultados.length === 0;
        chartSelected.innerHTML = seleccionados.map(jugador => `<span class="chart-player-selected">${jugador}<button type="button" aria-label="Quitar ${jugador}" data-remove-player="${jugador}">×</button></span>`).join('');
      };
      chartSearch.addEventListener('input', renderComparador);
      chartResults.addEventListener('click', event => {
        const button = event.target.closest('[data-add-player]');
        if (!button) return;
        seleccionados.push(button.dataset.addPlayer);
        chartSearch.value = '';
        renderComparador();
        renderPerfilChart();
      });
      chartSelected.addEventListener('click', event => {
        const button = event.target.closest('[data-remove-player]');
        if (!button) return;
        const index = seleccionados.findIndex(jugador => jugador === button.dataset.removePlayer);
        if (index !== -1) seleccionados.splice(index, 1);
        renderComparador();
        renderPerfilChart();
      });
      document.querySelectorAll('[data-profile-chart-metric]').forEach(button => {
        button.addEventListener('click', () => {
          metricaGraficoColectivas = button.dataset.profileChartMetric;
          document.querySelectorAll('[data-profile-chart-metric]').forEach(item => item.classList.toggle('active', item === button));
          renderPerfilChart();
        });
      });
      renderPerfilChart();
    }

    function mostrarIndiceJugadores() {
      const vistaIndice = el('vistaIndiceJugadores');
      const vistaPerfil = el('vistaPerfilJugador');
      if (vistaIndice) vistaIndice.hidden = false;
      if (vistaPerfil) vistaPerfil.hidden = true;
      if (jugadorSeleccionadoActual) {
        jugadorSeleccionadoActual = null;
      }
    }

    // ==========================
    // Eventos UI
    // ==========================
    function aplicarFiltros(){
      const { formato, puntuacion, jugador } = getFiltrosActivos();
      renderPartidos(formato, puntuacion, jugador);
      renderTemporadaPorFormato(formato, puntuacion, jugador);
      renderColectivasPorFormato(formato, puntuacion, jugador);
      renderClutchPorFormato(formato, puntuacion, jugador);

      const selectedPlayer = el('perfilJugador').value;
      if(selectedPlayer){
        renderPlayerStats(selectedPlayer, formato, puntuacion);
      }

      const activeTab = document.querySelector('.tab.active')?.dataset.tab;
      if (activeTab === 'tab-jugadores') {
        const vistaPerfil = el('vistaPerfilJugador');
        if (vistaPerfil && !vistaPerfil.hidden && jugadorSeleccionadoActual) {
          renderPerfilDetallado(jugadorSeleccionadoActual, formato, puntuacion);
        } else {
          renderIndiceJugadores(formato, puntuacion);
        }
      }
    }

    document.querySelectorAll('.tab').forEach(btn=>{
    btn.addEventListener('click',()=>{
        document.querySelectorAll('.tab').forEach(b=>b.classList.remove('active'));
        btn.classList.add('active');
        const id=btn.dataset.tab;
        document.querySelectorAll('[id^="tab-"]').forEach(v=> v.hidden = (v.id!==id));
        document.querySelectorAll('.nav-link').forEach(item => item.classList.toggle('active', item.dataset.navTarget === id));
        if (id === 'tab-jugadores') {
          jugadorSeleccionadoActual = null;
          document.getElementById('vistaIndiceJugadores').hidden = false;
          document.getElementById('vistaPerfilJugador').hidden = true;
        }
        if (id === 'tab-simulacion') {
          renderSimulationScreen();
          return;
        }
        aplicarFiltros();
    })
    });

    document.addEventListener('click', (event) => {
      const link = event.target.closest('.player-link');
      if (link) abrirPerfilJugador(link.dataset.player);
    });

    el('selFormato').addEventListener('change', ()=>{
      aplicarFiltros();
    });

    el('selPuntuacion').addEventListener('change', ()=>{
      aplicarFiltros();
    });

    el('perfilJugador').addEventListener('change', ()=>{
      const selectedPlayer = el('perfilJugador').value;
      aplicarFiltros();
      if (!selectedPlayer) el('perfilJugadorStats').innerHTML = '';
    });

    el('selOrdenJugadores').addEventListener('change', ()=>{
      const orden = el('selOrdenJugadores').value;
      const umbralPartidos = el('umbralPartidosJugadores');
      const umbralWinRate = el('umbralWinRateJugadores');
      const admiteUmbral = orden !== 'alfabetico';
      umbralPartidos.disabled = !admiteUmbral;
      umbralWinRate.disabled = !admiteUmbral;
      umbralPartidos.value = '';
      umbralWinRate.value = '';
      const { formato, puntuacion } = getFiltrosActivos();
      renderIndiceJugadores(formato, puntuacion);
    });

    const actualizarUmbralJugadores = ()=>{
      const { formato, puntuacion } = getFiltrosActivos();
      renderIndiceJugadores(formato, puntuacion);
    };
    el('umbralPartidosJugadores').addEventListener('input', actualizarUmbralJugadores);
    el('umbralWinRateJugadores').addEventListener('input', actualizarUmbralJugadores);
    el('buscarJugador').addEventListener('input', actualizarUmbralJugadores);

    el('umbralPartidosJugadores').value = '';
    el('umbralWinRateJugadores').value = '';

    el('btnEstimado').addEventListener('click', ()=>{
    const equipo = el('txtEquipo').value.split(',').map(s=>s.trim()).filter(Boolean);
    if(equipo.length===0){ el('outEstimado').textContent='Introduce al menos un nombre.'; return; }
    const {estimado, faltan} = temporada.calcular_win_rate_estimado(equipo);
    if(estimado!==null){
        el('outEstimado').innerHTML = `Win rate estimado: <b>${fmtPct(estimado)}</b>${faltan.length? ` · Sin datos (\u2265 5 pj): ${faltan.join(', ')}`:''}`;
    }else{
        el('outEstimado').textContent = `No hay suficientes datos para estimar. ${faltan.length? 'Faltan: '+faltan.join(', '):''}`;
    }
    });

    el('btnEquipo').addEventListener('click', ()=>{
    const equipo = el('txtEquipo').value.split(',').map(s=>s.trim()).filter(Boolean);
    if(equipo.length === 0){
        el('outEquipo').textContent = 'Introduce al menos un jugador.';
        return;
    }

    const resultado = temporada.calcular_win_rate_equipo(equipo);

    if(resultado.mensaje){
        el('outEquipo').textContent = resultado.mensaje;
    } else {
        el('outEquipo').textContent = `Win rate de equipo: ${fmtPct(resultado["win rate"])} (${resultado.partidos} partidos juntos)`;
    }
});

    el('btnEstimadoMasMenos').addEventListener('click', ()=>{
      const equipo = el('txtEquipoMasMenos').value.split(',').map(s=>s.trim()).filter(Boolean);
      if(equipo.length === 0){ el('outEstimadoMasMenos').textContent = 'Introduce al menos un nombre.'; return; }
      const {estimado, faltan} = temporada.calcular_mas_menos_por_partido_estimado(equipo);
      if(estimado !== null){
        el('outEstimadoMasMenos').innerHTML = `+/- por partido estimado: <b>${estimado >= 0 ? '+' : ''}${fmt1(estimado)}</b>${faltan.length ? ` · Sin datos (≥ 5 pj): ${faltan.join(', ')}` : ''}`;
      }else{
        el('outEstimadoMasMenos').textContent = `No hay suficientes datos para estimar. ${faltan.length ? 'Faltan: ' + faltan.join(', ') : ''}`;
      }
    });

    el('btnEquipoMasMenos').addEventListener('click', ()=>{
      const equipo = el('txtEquipoMasMenos').value.split(',').map(s=>s.trim()).filter(Boolean);
      if(equipo.length === 0){ el('outEquipoMasMenos').textContent = 'Introduce al menos un jugador.'; return; }
      const resultado = temporada.calcular_mas_menos_por_partido_equipo(equipo);
      if(resultado.mensaje){
        el('outEquipoMasMenos').textContent = resultado.mensaje;
      }else{
        el('outEquipoMasMenos').textContent = `+/- por partido de equipo: ${resultado.mas_menos >= 0 ? '+' : ''}${fmt1(resultado.mas_menos)} (${resultado.partidos} partidos juntos)`;
      }
    });

    const SIMULATION_POOL = ["Aleix", "Arnau", "Cavi", "Diaz", "Eric", "Ert", "Grinyo", "Jamo", "Llongueras", "Blasi", "Batalla", "Raset", "Pep", "Ot", "Gomez", "Moya", "Andreu"];
    const SUPABASE_URL = "https://fawwabuyxulydwdnzqmx.supabase.co" || '';
    const SUPABASE_ANON_KEY = "sb_publishable_pn-ioI0Sgw00hWINTUvWFg_Zk2HTZXz" || '';
    const supabaseClient = SUPABASE_URL && SUPABASE_ANON_KEY && window.supabase
      ? window.supabase.createClient(SUPABASE_URL, SUPABASE_ANON_KEY)
      : null;
    const ULTIMATE_ADMIN_EMAIL = 'eric.matasp12@gmail.com';
    const ULTIMATE_PRICE_PER_OVERALL = 100;
    const ULTIMATE_SPECIAL_CARDS = [
      { id: 'aleix_if', name: 'Aleix_IF', displayName: 'Aleix', overall: 78, price: 10000, image_path: 'cards/Aleix_IF_Card.png', isSpecial: true, event: 'totw' },
      { id: 'jamo_motm', name: 'Jamo_MOTM', displayName: 'Jamo', overall: 84, price: 20000, image_path: 'cards/Jamo_MOTM_Card.png', isSpecial: true, event: 'totw' },
      { id: 'diaz_if', name: 'Diaz_IF', displayName: 'Diaz', overall: 79, price: 10000, image_path: 'cards/Diaz_IF_Card.png', isSpecial: true, event: 'totw' },
      { id: 'eric_record_breaker', name: 'Eric_Record_Breaker', displayName: 'Eric', overall: 87, price: 50000, image_path: 'cards/Eric_Record_Breaker_Card.png', isSpecial: true, event: 'record_breaker' },
      { id: 'llongueras_flashback', name: 'Llongueras_Flashback', displayName: 'Llongueras', overall: 84, price: 25000, image_path: 'cards/Llongueras_Flashback_Card.png', isSpecial: true, event: 'flashback' },
      { id: 'raset_flashback', name: 'Raset_Flashback', displayName: 'Raset', overall: 83, price: 25000, image_path: 'cards/Raset_Flashback_Card.png', isSpecial: true, event: 'flashback' }
    ];

    const ULTIMATE_BASE_CATALOG = SIMULATION_POOL.map(name => ({
      id: name.toLowerCase(),
      name,
      overall: { Aleix: 74, Arnau: 78, Cavi: 70, Diaz: 76, Eric: 79, Ert: 74, Grinyo: 64, Jamo: 71, Llongueras: 70, Blasi: 67, Batalla: 63, Raset: 68, Pep: 64, Ot: 68, Gomez: 72, Moya: 63, Andreu: 65 }[name],
      image_path: `cards/${name}_Card.png`,
      isSpecial: false
    })).map(card => ({ ...card, price: card.overall * ULTIMATE_PRICE_PER_OVERALL }));

    const ULTIMATE_CARD_CATALOG = [...ULTIMATE_BASE_CATALOG, ...ULTIMATE_SPECIAL_CARDS];
    const SIMULATION_WIN_SCORE = 11;
    const SIMULATION_ACCESS_PASSWORD = 'basketcadafinde';
    const SIMULATION_FORMAT_OPTIONS = [
      { value: '2vs2', label: '2 vs 2', playersPerTeam: 2 },
      { value: '3vs3', label: '3 vs 3', playersPerTeam: 3 },
      { value: '4vs4', label: '4 vs 4', playersPerTeam: 4 },
      { value: '5vs5', label: '5 vs 5', playersPerTeam: 5 }
    ];
    const SIMULATION_WIN_OPTIONS = [
      { value: '11', label: 'A 11 puntos', score: 11 },
      { value: '21', label: 'A 21 puntos', score: 21 }
    ];
    const SIMULATION_MESSAGE_DELAY_MS = 5000;
    const SIMULATION_CPU_DELAY_MS = 6000;
    const SIMULATION_FOLLOWUP_DELAY_MS = 1200;
    const SIMULATION_RESULT_DELAY_MS = 5000;
    const SIMULATION_FEED_LIMIT = 4;
    const SIMULATION_ATTRIBUTE_NAMES = [
      "tiro_cercano","bandeja_en_carrera","tiro_media_distancia","triple","precision_pase","manejo_balon",
      "defensa_interior","defensa_exterior","robo","tapon","rebote_ofensivo","rebote_defensivo",
      "velocidad","agilidad","fuerza"
    ];
    const SIMULATION_SHOT_MODE_OPTIONS = [
      { value: 'classic', label: 'Clásica' },
      { value: 'meter', label: 'Barra de tiro' }
    ];
    const SIMULATION_PLAYER_ATTRS = {
      Aleix: { tiro_cercano: 84, bandeja_en_carrera: 86, tiro_media_distancia: 75, triple: 67, precision_pase: 83, manejo_balon: 81, defensa_interior: 64, defensa_exterior: 79, robo: 60, tapon: 51, rebote_ofensivo: 59, rebote_defensivo: 68, velocidad: 85, agilidad: 84, fuerza: 62 },
      Arnau: { tiro_cercano: 78, bandeja_en_carrera: 92, tiro_media_distancia: 78, triple: 87, precision_pase: 81, manejo_balon: 80, defensa_interior: 61, defensa_exterior: 82, robo: 75, tapon: 64, rebote_ofensivo: 63, rebote_defensivo: 73, velocidad: 79, agilidad: 89, fuerza: 68 },
      Cavi: { tiro_cercano: 66, bandeja_en_carrera: 59, tiro_media_distancia: 63, triple: 61, precision_pase: 70, manejo_balon: 52, defensa_interior: 82, defensa_exterior: 74, robo: 71, tapon: 70, rebote_ofensivo: 81, rebote_defensivo: 88, velocidad: 78, agilidad: 68, fuerza: 84 },
      Diaz: { tiro_cercano: 76, bandeja_en_carrera: 72, tiro_media_distancia: 66, triple: 63, precision_pase: 83, manejo_balon: 71, defensa_interior: 76, defensa_exterior: 84, robo: 82, tapon: 74, rebote_ofensivo: 87, rebote_defensivo: 86, velocidad: 80, agilidad: 78, fuerza: 74 },
      Eric: { tiro_cercano: 87, bandeja_en_carrera: 75, tiro_media_distancia: 77, triple: 76, precision_pase: 89, manejo_balon: 83, defensa_interior: 80, defensa_exterior: 68, robo: 72, tapon: 85, rebote_ofensivo: 81, rebote_defensivo: 79, velocidad: 73, agilidad: 70, fuerza: 82 },
      Ert: { tiro_cercano: 83, bandeja_en_carrera: 70, tiro_media_distancia: 71, triple: 73, precision_pase: 77, manejo_balon: 78, defensa_interior: 77, defensa_exterior: 64, robo: 65, tapon: 74, rebote_ofensivo: 73, rebote_defensivo: 70, velocidad: 72, agilidad: 70, fuerza: 79 },
      Grinyo: { tiro_cercano: 62, bandeja_en_carrera: 60, tiro_media_distancia: 70, triple: 63, precision_pase: 70, manejo_balon: 49, defensa_interior: 71, defensa_exterior: 76, robo: 57, tapon: 55, rebote_ofensivo: 61, rebote_defensivo: 70, velocidad: 68, agilidad: 80, fuerza: 62 },
      Jamo: { tiro_cercano: 68, bandeja_en_carrera: 69, tiro_media_distancia: 65, triple: 78, precision_pase: 76, manejo_balon: 61, defensa_interior: 81, defensa_exterior: 71, robo: 72, tapon: 82, rebote_ofensivo: 67, rebote_defensivo: 75, velocidad: 67, agilidad: 67, fuerza: 63 },
      Llongueras: { tiro_cercano: 76, bandeja_en_carrera: 72, tiro_media_distancia: 65, triple: 74, precision_pase: 77, manejo_balon: 63, defensa_interior: 65, defensa_exterior: 69, robo: 68, tapon: 53, rebote_ofensivo: 78, rebote_defensivo: 67, velocidad: 81, agilidad: 73, fuerza: 75 },
      Blasi: { tiro_cercano: 77, bandeja_en_carrera: 68, tiro_media_distancia: 64, triple: 60, precision_pase: 73, manejo_balon: 60, defensa_interior: 67, defensa_exterior: 67, robo: 73, tapon: 58, rebote_ofensivo: 63, rebote_defensivo: 71, velocidad: 75, agilidad: 61, fuerza: 78 },
      Batalla: { tiro_cercano: 61, bandeja_en_carrera: 68, tiro_media_distancia: 60, triple: 58, precision_pase: 66, manejo_balon: 51, defensa_interior: 63, defensa_exterior: 78, robo: 75, tapon: 67, rebote_ofensivo: 69, rebote_defensivo: 62, velocidad: 67, agilidad: 73, fuerza: 49 },
      Raset: { tiro_cercano: 68, bandeja_en_carrera: 62, tiro_media_distancia: 73, triple: 81, precision_pase: 72, manejo_balon: 61, defensa_interior: 62, defensa_exterior: 80, robo: 81, tapon: 59, rebote_ofensivo: 57, rebote_defensivo: 63, velocidad: 75, agilidad: 66, fuerza: 72 },
      Pep: { tiro_cercano: 59, bandeja_en_carrera: 61, tiro_media_distancia: 58, triple: 65, precision_pase: 67, manejo_balon: 62, defensa_interior: 60, defensa_exterior: 72, robo: 73, tapon: 60, rebote_ofensivo: 66, rebote_defensivo: 64, velocidad: 75, agilidad: 72, fuerza: 65 },
      Ot: { tiro_cercano: 70, bandeja_en_carrera: 74, tiro_media_distancia: 63, triple: 59, precision_pase: 68, manejo_balon: 63, defensa_interior: 72, defensa_exterior: 74, robo: 63, tapon: 73, rebote_ofensivo: 71, rebote_defensivo: 75, velocidad: 74, agilidad: 70, fuerza: 66 },
      Gomez: { tiro_cercano: 71, bandeja_en_carrera: 75, tiro_media_distancia: 66, triple: 74, precision_pase: 69, manejo_balon: 72, defensa_interior: 73, defensa_exterior: 74, robo: 61, tapon: 80, rebote_ofensivo: 62, rebote_defensivo: 77, velocidad: 70, agilidad: 76, fuerza: 75 },
      Moya: { tiro_cercano: 58, bandeja_en_carrera: 60, tiro_media_distancia: 59, triple: 54, precision_pase: 67, manejo_balon: 61, defensa_interior: 60, defensa_exterior: 79, robo: 79, tapon: 61, rebote_ofensivo: 59, rebote_defensivo: 55, velocidad: 76, agilidad: 67, fuerza: 79 },
      Andreu: { tiro_cercano: 66, bandeja_en_carrera: 63, tiro_media_distancia: 70, triple: 66, precision_pase: 72, manejo_balon: 67, defensa_interior: 62, defensa_exterior: 64, robo: 64, tapon: 57, rebote_ofensivo: 61, rebote_defensivo: 63, velocidad: 68, agilidad: 63, fuerza: 71 },
      Jamo_MOTM: { tiro_cercano: 78, bandeja_en_carrera: 83, tiro_media_distancia: 77, triple: 95, precision_pase: 88, manejo_balon: 83, defensa_interior: 90, defensa_exterior: 79, robo: 84, tapon: 90, rebote_ofensivo: 78, rebote_defensivo: 82, velocidad: 83, agilidad: 91, fuerza: 72 },
      Eric_Record_Breaker: { tiro_cercano: 91, bandeja_en_carrera: 87, tiro_media_distancia: 85, triple: 82, precision_pase: 99, manejo_balon: 94, defensa_interior: 85, defensa_exterior: 82, robo: 79, tapon: 89, rebote_ofensivo: 90, rebote_defensivo: 85, velocidad: 81, agilidad: 84, fuerza: 84 },
      Diaz_IF: { tiro_cercano: 80, bandeja_en_carrera: 72, tiro_media_distancia: 67, triple: 72, precision_pase: 84, manejo_balon: 76, defensa_interior: 78, defensa_exterior: 85, robo: 86, tapon: 74, rebote_ofensivo: 88, rebote_defensivo: 86, velocidad: 80, agilidad: 80, fuerza: 78 },
      Aleix_IF: { tiro_cercano: 86, bandeja_en_carrera: 88, tiro_media_distancia: 81, triple: 68, precision_pase: 84, manejo_balon: 85, defensa_interior: 65, defensa_exterior: 80, robo: 65, tapon: 65, rebote_ofensivo: 64, rebote_defensivo: 75, velocidad: 86, agilidad: 89, fuerza: 64 },
      Llongueras_Flashback: { tiro_cercano: 89, bandeja_en_carrera: 88, tiro_media_distancia: 80, triple: 82, precision_pase: 85, manejo_balon: 88, defensa_interior: 71, defensa_exterior: 85, robo: 86, tapon: 72, rebote_ofensivo: 82, rebote_defensivo: 84, velocidad: 89, agilidad: 82, fuerza: 89 },
      Raset_Flashback: { tiro_cercano: 80, bandeja_en_carrera: 76, tiro_media_distancia: 84, triple: 91, precision_pase: 87, manejo_balon: 79, defensa_interior: 75, defensa_exterior: 90, robo: 89, tapon: 76, rebote_ofensivo: 74, rebote_defensivo: 73, velocidad: 88, agilidad: 82, fuerza: 79 }
    };

    const SIMULATION_CSS = `
      .sim-shell { display:flex; flex-direction:column; gap:14px; color:#f4f7fb; }
      .sim-lobby, .sim-roster, .sim-game, .sim-finish { display:flex; flex-direction:column; gap:14px; }
      .sim-hero { display:flex; justify-content:center; padding:14px 12px; }
      .sim-main-button { min-width:180px; font-size:16px; font-weight:700; }
      .sim-setup { display:grid; grid-template-columns:1fr 1fr; gap:14px; }
      .sim-team { background:#102021; border:1px solid #315c59; border-radius:12px; padding:14px; }
      .sim-team h3 { margin:0 0 12px; }
      .sim-players { display:grid; grid-template-columns:repeat(auto-fit,minmax(140px,1fr)); gap:10px; }
      .sim-player-card { border:1px solid #315c59; border-radius:8px; background:#132628; padding:10px; display:flex; align-items:center; gap:10px; position:relative; overflow:visible; cursor:pointer; }
      .sim-player-card img { width:42px; height:42px; border-radius:50%; object-fit:cover; border:2px solid #22314b; }
      .sim-player-card .name { font-weight:700; text-transform:none; }
      .sim-player-card .role { font-size:11px; color:#91a3b0; text-transform:none; }
      .sim-player-card:hover, .sim-player-card.active { border-color:#d9ff8d; }
      .sim-tooltip { position:fixed; left:50%; top:50%; transform:translate(-50%, -50%); width:min(560px, calc(100vw - 24px)); max-height:calc(100vh - 32px); overflow-y:auto; background:#0d1520; border:1px solid #34507c; border-radius:12px; padding:9px; z-index:100; font-size:10px; color:#dfeaff; box-shadow:0 18px 50px rgba(0,0,0,.5); text-transform:none; display:none; }
      .sim-hover-summary { display:none; position:absolute; left:0; right:0; top:calc(100% + 8px); background:#0d1520; border:1px solid #34507c; border-radius:12px; padding:10px; z-index:19; box-shadow:0 10px 20px rgba(0,0,0,.25); }
      .sim-player-card:hover .sim-hover-summary { display:block; }
      .sim-player-card.active .sim-hover-summary { display:none; }
      .sim-player-card:hover.active .sim-tooltip { display:block; }
      .sim-detail-panel { display:none; }
      .sim-player-card.active .sim-detail-panel { display:block; }
      .sim-tooltip-title { display:flex; justify-content:space-between; align-items:center; gap:8px; margin-bottom:8px; font-size:13px; }
      .sim-player-meta { display:flex; flex-wrap:wrap; gap:6px; margin-bottom:10px; color:#a7bedf; }
      .sim-player-meta span { padding:4px 7px; border-radius:6px; background:#142036; border:1px solid #2a3b57; }
      .sim-stat-group { display:grid; gap:6px; }
      .sim-tooltip .sim-stat-group { grid-template-columns:repeat(2, minmax(0, 1fr)); column-gap:16px; }
      .sim-hover-summary { padding:10px; font-size:11px; }
      .sim-hover-summary .sim-tooltip-title { margin-bottom:6px; font-size:12px; }
      .sim-hover-summary .sim-player-meta { gap:4px; margin-bottom:7px; font-size:10px; }
      .sim-hover-summary .sim-player-meta span { padding:3px 5px; }
      .sim-hover-summary .sim-stat-group { gap:4px; }
      .sim-hover-summary .sim-stat-row { gap:6px; }
      .sim-hover-summary .sim-stat-value { font-size:11px; }
      .sim-hover-summary .sim-stat-bar { height:4px; }
      .sim-profile-attributes { display:grid; grid-template-columns:repeat(3, minmax(110px, 1fr)); gap:6px; }
      .sim-profile-attributes .type-card { min-width:0; padding:8px; }
      .sim-profile-attributes .type-card .title { font-size:11px; margin-bottom:5px; }
      .sim-profile-attributes .attribute-row { padding:4px 0; }
      .sim-profile-attributes .attribute-label { font-size:10px; }
      .sim-profile-attributes .attribute-label strong { font-size:11px; }
      .sim-profile-attributes .attribute-bar { height:5px; margin-top:4px; }
      .sim-available { background:#101725; border:1px solid #22314b; border-radius:16px; padding:14px; }
      .sim-available h3 { margin:0 0 12px; }
      .sim-available-grid { display:grid; grid-template-columns:repeat(auto-fit, minmax(180px, 1fr)); gap:10px; }
      .sim-lock-screen { min-height:520px; display:flex; align-items:center; justify-content:center; padding:24px; border:1px solid #17202d; border-radius:16px; background:radial-gradient(circle at center, #111925 0%, #05070a 72%); color:#e7eef6; }
      .sim-lock-card { width:min(420px, 100%); padding:28px; border:1px solid #27354a; border-radius:16px; background:rgba(5,8,12,.88); box-shadow:0 20px 60px rgba(0,0,0,.55); text-align:center; }
      .sim-lock-icon { width:54px; height:54px; display:grid; place-items:center; margin:0 auto 14px; border:1px solid #34445d; border-radius:50%; color:#91a3b0; font-size:24px; }
      .sim-lock-card h2 { margin:0 0 8px; font-size:22px; }
      .sim-lock-card p { margin:0 0 18px; color:#91a3b0; font-size:13px; }
      .sim-lock-form { display:flex; gap:8px; }
      .sim-lock-form input { flex:1; min-width:0; }
      .sim-lock-error { min-height:18px; margin-top:10px; color:#ff8b7b; font-size:12px; }
      .sim-stat-row { display:grid; grid-template-columns:minmax(0,1fr) auto; gap:8px; align-items:center; }
      .sim-stat-label { color:#cfe1ff; text-transform:capitalize; }
      .sim-stat-value { color:#fff; font-weight:700; }
      .sim-stat-bar { grid-column:1 / -1; height:5px; border-radius:99px; background:#1a2941; overflow:hidden; }
      .sim-stat-bar span { display:block; height:100%; border-radius:inherit; }
      .sim-stat-bar.best span { background:#46d39a; }
      .sim-stat-bar.worst span { background:#ff8b7b; }
      .sim-stat-bar.neutral span { background:#4f9cff; }
      .sim-config { display:grid; grid-template-columns:repeat(3, 1fr); gap:12px; width:min(740px,100%); margin:0 auto; }
      .sim-config label { display:grid; gap:6px; color:#a7bedf; font-size:12px; text-align:left; }
      .sim-config select { width:100%; background:#0f1521; border:1px solid #2a3b57; color:#eaf2ff; border-radius:10px; padding:9px 10px; }
      .sim-actions { display:flex; flex-wrap:wrap; gap:8px; justify-content:center; }
      .sim-action-button { background:#0f1521; border:1px solid #2a3b57; color:#eaf2ff; border-radius:10px; padding:8px 10px; }
      .sim-action-button.primary { background:#d9ff8d; border-color:#d9ff8d; color:#102021; }
      .sim-action-button.speed-x2 { background:rgba(217,255,141,.22); border-color:#9ec95b; color:#d9ff8d; }
      .sim-scorebar { position:relative; display:flex; align-items:center; justify-content:flex-end; gap:20px; padding:12px 16px; border-radius:12px; background:#102021; border:1px solid #315c59; }
      .sim-scoreline { position:absolute; left:16px; display:grid; grid-template-columns:92px auto 92px; align-items:center; gap:14px; width:max-content; }
      .sim-scoreline .sim-pill { width:92px; justify-content:center; box-sizing:border-box; }
      .sim-score { font-size:26px; font-weight:800; }
      .sim-score small { font-size:12px; color:#91a3b0; }
      .sim-status { display:flex; gap:12px; align-items:center; flex-wrap:wrap; justify-content:center; }
      .sim-feed { background:#102021; border:1px solid #315c59; border-radius:12px; padding:14px; min-height:140px; display:flex; flex-direction:column; gap:8px; }
      .sim-feed-item { border-left:2px solid #d9ff8d; padding:8px 10px; background:#132628; border-radius:8px; }
      .sim-feed-item.warning { border-left-color:#ffb454; }
      .sim-feed-item small { display:block; margin-top:4px; color:#a7bedf; font-size:11px; }
      .sim-live-grid { display:grid; grid-template-columns:1.5fr .9fr; gap:14px; }
      .sim-decision-panel { background:#102021; border:1px solid #315c59; border-radius:12px; padding:14px; }
      .sim-decision-panel h4 { margin:0 0 12px; }
      .sim-canvas-wrap { position:relative; width:100%; overflow:hidden; border:1px solid #315c59; border-radius:12px; background:#0a1215; }
      .sim-canvas { display:block; width:100%; height:auto; aspect-ratio:2400 / 1792; }
      .sim-canvas-hud { position:absolute; left:12px; top:12px; width:max-content; max-width:calc(100% - 24px); display:flex; align-items:center; gap:12px; padding:8px 12px; border:1px solid #315c59; border-radius:9px; background:#0a1215cc; pointer-events:none; }
      .sim-canvas-pause-hint { position:absolute; right:12px; top:12px; display:inline-flex; align-items:center; gap:7px; padding:6px 11px; border:1px solid #315c59; border-radius:9px; background:#0a1215a8; color:#c0d4d0; font-size:12px; font-weight:700; opacity:.75; pointer-events:none; backdrop-filter:blur(3px); }
      .sim-canvas-pause-hint kbd { display:inline-flex; align-items:center; justify-content:center; min-width:22px; height:22px; padding:0 6px; border-radius:5px; background:#132628; border:1px solid #4c7c77; border-bottom:2px solid #d9ff8d; color:#d9ff8d; font-family:inherit; font-size:11px; font-weight:900; }
      .sim-canvas-score { font-size:clamp(20px,3vw,34px); font-weight:900; letter-spacing:.03em; }
      .sim-canvas-info { color:#d9ff8d; font-size:12px; }
      .sim-canvas-feedback { position:absolute; right:14px; bottom:14px; padding:10px 12px; border:1px solid #315c59; border-radius:9px; background:#0a1215cc; color:#dfeaff; font-size:12px; line-height:1.55; pointer-events:none; }
      .sim-canvas-help { padding:10px 14px; border:1px solid #315c59; border-radius:10px; color:#a7bedf; font-size:12px; background:#102021; }
      .sim-canvas-pause { position:absolute; inset:0; display:grid; place-items:center; padding:18px; background:#02080acc; z-index:2; }
      .sim-canvas-pause-card { width:min(760px,100%); max-height:90%; overflow:auto; padding:20px; border:1px solid #d9ff8d; border-radius:12px; background:#102021; box-shadow:0 24px 80px #000b; }
      .sim-canvas-pause-card h3 { margin-top:0; color:#d9ff8d; }
      .sim-canvas-pause-actions { display:flex; gap:8px; flex-wrap:wrap; margin-bottom:14px; }
      .sim-canvas-box { width:100%; border-collapse:collapse; font-size:12px; }
      .sim-canvas-box th,.sim-canvas-box td { padding:6px; border-bottom:1px solid #315c59; text-align:left; }
      .sim-right-panel { display:flex; flex-direction:column; gap:12px; }
      .sim-pill { display:inline-flex; align-items:center; padding:4px 8px; border-radius:999px; background:#142036; color:#cfe1ff; font-size:12px; border:1px solid #2a3b57; }
      .sim-result-card { background:#102021; border:1px solid #315c59; border-radius:12px; padding:18px; }
      .sim-finish-grid { display:grid; grid-template-columns:1fr 1fr; gap:16px; margin-top:8px; }
      .sim-boxscore { margin-top:16px; }
      .sim-boxscore-team { padding:12px; border:1px solid #2a3b57; border-radius:12px; background:#0f1521; }
      .sim-boxscore-team + .sim-boxscore-team { margin-top:14px; border-top:3px solid #4f9cff; }
      .sim-boxscore-team.winner { border-color:#46d39a; background:linear-gradient(135deg,rgba(70,211,154,.16),#0f1521 55%); box-shadow:inset 0 0 0 1px rgba(70,211,154,.22); }
      .sim-boxscore-team.loser { border-color:#ff7468; background:linear-gradient(135deg,rgba(255,116,104,.14),#0f1521 55%); box-shadow:inset 0 0 0 1px rgba(255,116,104,.2); }
      .sim-boxscore-team h4 { margin:0 0 8px; color:#dfeaff; }
      .sim-boxscore table { width:100%; border-collapse:collapse; }
      .sim-boxscore th, .sim-boxscore td { padding:8px 6px; text-align:left; border-bottom:1px solid #263753; font-size:12px; }
      .sim-boxscore th { color:#8fa6c2; }
      .sim-result-team { display:flex; flex-wrap:wrap; gap:8px; }
      .sim-result-player { display:inline-flex; align-items:center; gap:6px; padding:6px 8px; border-radius:999px; background:#0f1521; border:1px solid #22314b; }
      .sim-result-player.winner { border-color:#4f9cff; background:#142036; }
      .sim-mvp { margin-top:12px; font-weight:700; color:#dfeaff; }
      .sim-mvp-badge { display:inline-flex; align-items:center; margin-left:6px; padding:2px 5px; border-radius:5px; background:#f4c542; color:#221b00; font-size:10px; font-weight:800; vertical-align:middle; }
      .sim-boxscore tr.mvp-row td { background:rgba(244,197,66,.12); border-bottom-color:rgba(244,197,66,.45); }
      .ut-shell { min-height:620px; padding:18px; color:#f4f7fb; background:linear-gradient(135deg,#08131a,#102b2c 52%,#191b23); border:1px solid #244b4b; border-radius:18px; }
      .ut-header { display:flex; align-items:center; justify-content:space-between; gap:16px; flex-wrap:wrap; padding-bottom:18px; border-bottom:1px solid #285050; }
      .ut-brand { font-size:22px; font-weight:900; letter-spacing:.08em; text-transform:uppercase; color:#d9ff8d; }
      .ut-status { display:flex; align-items:center; gap:8px; flex-wrap:wrap; font-size:12px; color:#c0d4d0; }
      .ut-status span { padding:7px 9px; border:1px solid #315c59; border-radius:8px; background:#102021; }
      .ut-signout { padding:7px 10px; border:1px solid #7b504b; border-radius:8px; background:#2a1e20; color:#ffd2ca; font-size:12px; font-weight:800; }
      .ut-nav { display:grid; grid-template-columns:repeat(3,1fr); gap:8px; margin:18px 0 22px; }
      .ut-nav button { border-radius:8px; padding:12px; background:#122526; border-color:#315c59; text-transform:uppercase; font-size:11px; font-weight:800; letter-spacing:.08em; }
      .ut-nav button.active { background:#d9ff8d; border-color:#d9ff8d; color:#102021; }
      .ut-title-row { display:flex; align-items:end; justify-content:space-between; gap:12px; margin-bottom:16px; }
      .ut-title-row h2 { margin:0; font-size:26px; letter-spacing:-.03em; }
      .ut-title-row p { margin:4px 0 0; color:#9cbab3; font-size:13px; }
      .ut-card-grid { display:grid; grid-template-columns:repeat(auto-fit,minmax(160px,1fr)); gap:14px; }
      .ut-market-carousel { display:grid; grid-template-columns:38px minmax(0,1fr) 38px; align-items:center; gap:10px; width:100%; }
      .ut-market-window { min-width:0; overflow:hidden; }
      .ut-market-track { display:grid; grid-template-columns:repeat(3,minmax(0,1fr)); gap:14px; }
      .ut-market-arrow { display:grid; place-items:center; width:38px; height:38px; padding:0; border-radius:50%; background:#132628; color:#d9ff8d; border-color:#37605c; font-size:22px; }
      .ut-market-arrow:hover { border-color:#d9ff8d; }
      .ut-card { background:#132628; border:1px solid #37605c; border-radius:10px; padding:9px; cursor:pointer; transition:transform .15s ease,border-color .15s ease; }
      .ut-card:hover { transform:translateY(-3px); border-color:#d9ff8d; }
      .ut-card > img { display:block; width:100%; aspect-ratio:2 / 3; object-fit:cover; border-radius:6px; background:#0a1215; }
      .ut-card-info { display:flex; justify-content:space-between; gap:8px; align-items:center; padding-top:9px; font-size:12px; }
      .ut-card-info strong { color:#fff; }
      .ut-card-info small { color:#d9ff8d; font-weight:800; }
      .ut-card button { width:100%; margin-top:9px; padding:8px; border-radius:7px; font-size:12px; font-weight:800; display:inline-flex; align-items:center; justify-content:center; gap:5px; }
      .ut-card button .ut-coin-img { width:15px; height:15px; margin:0; flex-shrink:0; }
      .ut-card button:disabled { cursor:not-allowed; opacity:.55; }
      .ut-empty { padding:28px; border:1px dashed #37605c; text-align:center; color:#9cbab3; }
      .ut-auth { width:min(430px,100%); margin:40px auto; padding:28px; background:#102021; border:1px solid #37605c; border-radius:12px; }
      .ut-auth h2, .ut-auth p, .ut-auth label { color:#f4f7fb; }
      .ut-auth h2 { margin:0 0 8px; color:#d9ff8d; }
      .ut-auth p { color:#9cbab3; font-size:13px; }
      .ut-auth form { display:grid; gap:9px; margin-top:18px; }
      .ut-auth input { background:#0a1517; border-color:#315c59; border-radius:7px; }
      .ut-auth input { color:#fff; }
      .ut-auth input::placeholder { color:#8faeaa; }
      .ut-auth-actions { display:flex; gap:8px; flex-wrap:wrap; }
      .ut-auth-actions button { flex:1; min-width:140px; border-radius:7px; }
      .ut-primary { background:#d9ff8d !important; border-color:#d9ff8d !important; color:#102021 !important; font-weight:900; }
      .ut-error { min-height:18px; color:#ff9e91; font-size:12px; }
      .ut-modal-backdrop { position:fixed; inset:0; z-index:200; display:grid; place-items:center; padding:16px; background:rgba(2,8,10,.82); }
      .ut-modal { position:relative; display:grid; grid-template-columns:260px 1fr; gap:20px; width:min(820px,100%); max-height:95vh; overflow-y:auto; padding:16px 20px; background:#102021; border:1px solid #d9ff8d; border-radius:12px; box-shadow:0 24px 80px rgba(0,0,0,.6); align-items:start; }
      .ut-card-column { min-width:0; }
      .ut-card-column > img { display:block; width:100%; max-width:245px; margin:0 auto; border-radius:8px; }
      .ut-modal h2 { margin:0; font-size:24px; color:#d9ff8d; }
      .ut-modal p { color:#9cbab3; }
      .ut-close { position:absolute; right:10px; top:8px; border:0; background:transparent; color:#fff; font-size:24px; padding:2px 8px; box-shadow:none; z-index:5; }
      .ut-attributes { display:grid; grid-template-columns:repeat(2,minmax(0,1fr)); gap:6px; }
      .ut-attribute { display:flex; justify-content:space-between; gap:8px; padding:6px; background:#152b2c; border-radius:6px; color:#b5cfca; font-size:11px; }
      .ut-attribute strong { color:#fff; }
      .ut-profile-attributes { display:grid; grid-template-columns:repeat(2,minmax(0,1fr)); gap:8px; margin-top:4px; }
      .ut-profile-attributes .type-card { min-width:0; padding:8px 10px; }
      .ut-profile-attributes .type-card .title { margin-bottom:4px; font-size:11px; }
      .ut-profile-attributes .attribute-row { padding:4px 0; }
      .ut-profile-attributes .attribute-bar { height:5px; margin-top:4px; }
      .ut-stat-heading { margin-top:10px; padding-top:8px; border-top:1px solid #315c59; color:#d9ff8d; font-size:11px; font-weight:800; text-transform:uppercase; letter-spacing:.08em; }
      .ut-game-stats { display:grid; grid-template-columns:repeat(2,minmax(0,1fr)); gap:5px; margin-top:6px; }
      .ut-game-stat { display:flex; justify-content:space-between; gap:6px; padding:5px 7px; border:1px solid #315c59; border-radius:6px; background:#132628; color:#a9c2bd; font-size:11px; }
      .ut-game-stat strong { color:#fff; }
      .ut-pack { display:flex; justify-content:center; gap:12px; min-height:260px; margin:24px 0; perspective:900px; }
      .ut-pack-card { width:170px; transform:rotateY(180deg); opacity:.35; transition:transform .7s ease,opacity .35s ease; }
      .ut-pack-card img { display:block; width:100%; border-radius:8px; box-shadow:0 12px 30px rgba(0,0,0,.35); }
      .ut-pack.is-open .ut-pack-card { transform:rotateY(0); opacity:1; }
      .ut-pack.is-open .ut-pack-card:nth-child(2) { transition-delay:.18s; }
      .ut-welcome { max-width:620px; margin:20px auto; padding:30px 18px; text-align:center; }
      .ut-welcome h2 { font-size:30px; margin:14px 0 6px; }
      .ut-welcome p { color:#9cbab3; }
      .ut-play-card { width:min(150px,22vw); cursor:pointer; transition:transform .15s ease,filter .15s ease; }
      .ut-play-card:hover, .ut-play-card.selected:hover { transform:translateY(-6px) scale(1.05); filter:drop-shadow(0 12px 20px rgba(217,255,141,.38)); z-index:3; }
      .ut-play-card.selected { filter:drop-shadow(0 6px 12px rgba(217,255,141,.18)); }
      .ut-play-card img { display:block; width:100%; border:1px solid #37605c; border-radius:8px; }
      .ut-play-meta { padding-top:6px; color:#d9ff8d; font-size:11px; font-weight:800; text-align:center; }
      .ut-side-label { margin-bottom:8px; text-align:center; color:#9cbab3; font-size:11px; font-weight:800; letter-spacing:.1em; }
      .ut-dice { margin-left:5px; padding:1px 5px; border:1px solid #37605c; border-radius:5px; color:#d9ff8d; background:#132628; box-shadow:none; }
      .ut-match-preview { display:grid; grid-template-columns:1fr auto 1fr; align-items:center; gap:12px; margin-bottom:16px; }
      .ut-match-team { display:flex; justify-content:center; gap:8px; flex-wrap:wrap; }
      .ut-match-team { align-items:flex-start; display:grid; grid-template-columns:repeat(2,minmax(100px,150px)); }
      .ut-match-team img { width:100%; max-width:150px; border:1px solid #37605c; border-radius:5px; }
      .ut-swap-backdrop { position:fixed; inset:0; z-index:210; display:grid; place-items:center; padding:16px; background:rgba(2,8,10,.78); }
      .ut-swap-window { position:relative; width:min(700px,100%); max-height:86vh; overflow-y:auto; padding:20px; background:#102021; border:1px solid #d9ff8d; border-radius:12px; box-shadow:0 24px 80px rgba(0,0,0,.6); }
      .ut-swap-window h3 { margin:0; color:#d9ff8d; }
      .ut-swap-window p { margin:6px 0 0; color:#9cbab3; font-size:13px; }
      .ut-swap-options { display:grid; grid-template-columns:repeat(3, minmax(0, 1fr)); gap:14px; width:100%; }
      .ut-swap-option { padding:10px; text-align:left; background:#132628; border:1px solid #37605c; border-radius:10px; width:100%; }
      .ut-swap-option:hover { border-color:#d9ff8d; transform:translateY(-2px); }
      .ut-swap-option img { display:block; width:100%; aspect-ratio:2 / 3; object-fit:cover; border-radius:7px; }
      .ut-swap-option span { display:block; padding-top:8px; color:#d9ff8d; font-size:12px; font-weight:800; text-align:center; }
      .ut-vs { font-weight:900; color:#d9ff8d; }
      @media (max-width:600px) { .ut-shell { padding:12px; } .ut-nav { grid-template-columns:1fr; } .ut-modal { grid-template-columns:1fr; } .ut-match-preview { grid-template-columns:1fr; } .ut-swap-options { grid-template-columns:repeat(2, minmax(0, 1fr)); } }
      @media (max-width: 900px) { .sim-live-grid, .sim-setup, .sim-finish-grid { grid-template-columns:1fr; } .sim-config { grid-template-columns:1fr; } .sim-profile-attributes { grid-template-columns:repeat(2, minmax(145px, 1fr)); } }
      @media (max-width: 520px) { .sim-profile-attributes { grid-template-columns:1fr; } }
      .ut-club-Wrap { position:relative; padding-bottom:64px; }
      .ut-lineup-fab { position:fixed; right:32px; bottom:32px; z-index:90; padding:12px 20px; border-radius:999px; background:#d9ff8d; color:#102021; border:2px solid #102021; font-size:14px; font-weight:900; text-transform:uppercase; letter-spacing:.06em; box-shadow:0 12px 30px rgba(0,0,0,.55); cursor:pointer; display:inline-flex; align-items:center; gap:8px; }
      .ut-lineup-fab:hover { transform:translateY(-2px); box-shadow:0 16px 36px rgba(217,255,141,.35); }
      .ut-pitch-board { position:relative; width:100%; max-width:860px; margin:0 auto; aspect-ratio:2400 / 1792; border:2px solid #37605c; border-radius:14px; overflow:hidden; background:#0a1215 url('images/pizarra_original_media_pista.jpg') center/cover no-repeat; box-shadow:0 20px 50px rgba(0,0,0,.5); }
      .ut-pitch-slot { position:absolute; transform:translate(-50%, -50%); width:clamp(64px, 10.2vw, 96px); cursor:pointer; transition:transform .16s ease, filter .16s ease; text-align:center; z-index:2; }
      .ut-pitch-slot:hover { transform:translate(-50%, -54%) scale(1.06); filter:drop-shadow(0 12px 20px rgba(217,255,141,.35)); z-index:5; }
      .ut-pitch-slot img { display:block; width:100%; aspect-ratio:2 / 3; object-fit:cover; border-radius:8px; border:2px solid #d9ff8d; background:#102021; box-shadow:0 8px 20px rgba(0,0,0,.6); }
      .ut-pitch-slot-empty { display:grid; place-items:center; width:100%; aspect-ratio:2 / 3; border-radius:8px; border:2px dashed #d9ff8d; background:rgba(16,32,33,.82); color:#d9ff8d; font-size:24px; font-weight:900; }
      .ut-pitch-slot-label { margin-top:4px; padding:2px 6px; border-radius:6px; background:rgba(10,18,21,.92); border:1px solid #37605c; color:#fff; font-size:10px; font-weight:800; white-space:nowrap; overflow:hidden; text-overflow:ellipsis; }
      .ut-pitch-slot-pos { display:inline-block; color:#d9ff8d; margin-right:3px; }
      .ut-lineup-toolbar { display:flex; align-items:center; justify-content:space-between; gap:12px; flex-wrap:wrap; margin-bottom:14px; padding:12px 14px; background:#102021; border:1px solid #315c59; border-radius:12px; }
      .ut-lineup-controls { display:flex; align-items:center; gap:10px; flex-wrap:wrap; }
      .ut-lineup-controls select { width:auto; min-width:130px; background:#0a1517; border:1px solid #37605c; color:#fff; font-weight:700; padding:8px 12px; border-radius:8px; }
      .ut-swap-section-title { margin:14px 0 8px; padding-bottom:4px; border-bottom:1px solid #285050; color:#d9ff8d; font-size:12px; font-weight:900; text-transform:uppercase; letter-spacing:.06em; }
      .ut-swap-option.recommended { border-color:#d9ff8d; background:linear-gradient(180deg, rgba(217,255,141,.14), #132628); box-shadow:0 0 12px rgba(217,255,141,.18); }
      section.panel, #tab-simulacion, #sim-content, .ut-shell { min-width:0; max-width:100%; overflow-x:hidden; }
      .ut-market-wrap { position:relative; padding-bottom:68px; }
      .ut-events-fab { position:fixed; right:32px; bottom:32px; z-index:90; padding:12px 22px; border-radius:999px; background:linear-gradient(135deg, #f4c542, #ff7b00); color:#101418; border:2px solid #fff3c4; font-size:14px; font-weight:900; text-transform:uppercase; letter-spacing:.06em; box-shadow:0 12px 30px rgba(0,0,0,.65); cursor:pointer; display:inline-flex; align-items:center; gap:8px; transition:transform .15s ease, box-shadow .15s ease; }
      .ut-events-fab:hover { transform:translateY(-2px) scale(1.02); box-shadow:0 16px 38px rgba(244,197,66,.45); }
      .ut-events-stage { position:relative; width:100%; max-width:100%; min-width:0; margin:0 auto; overflow:hidden; border-radius:16px; border:2px solid #37605c; box-shadow:0 22px 55px rgba(0,0,0,.65); box-sizing:border-box; }
      .ut-events-slider { display:flex; width:100%; transition:transform .5s cubic-bezier(.22, 1, .36, 1); will-change:transform; }
      .ut-event-slide { flex:0 0 100%; width:100%; min-width:0; min-height:420px; padding:26px 56px; background-size:cover; background-position:center; background-repeat:no-repeat; display:flex; flex-direction:column; justify-content:center; align-items:center; position:relative; box-sizing:border-box; }
      .ut-event-cards-row { display:grid; grid-template-columns:repeat(3, minmax(0, 175px)); justify-content:center; align-items:center; gap:20px; width:100%; z-index:2; }
      .ut-event-slide:nth-child(2) .ut-event-cards-row { grid-template-columns:minmax(0, 235px); }
      .ut-event-slide:nth-child(3) .ut-event-cards-row { grid-template-columns:repeat(2, minmax(0, 205px)); gap:28px; }
      .ut-special-card { width:100%; min-width:0; background:transparent !important; border:0 !important; padding:0; cursor:pointer; transition:transform .2s ease, filter .2s ease; display:flex; flex-direction:column; align-items:center; }
      .ut-special-card:hover { transform:translateY(-6px) scale(1.03); filter:drop-shadow(0 16px 24px rgba(0,0,0,.75)); }
      .ut-special-card > img { display:block; width:100%; height:auto; object-fit:contain; background:transparent !important; border:0 !important; filter:drop-shadow(0 12px 20px rgba(0,0,0,.65)); }
      .ut-special-buy { display:inline-flex; align-items:center; justify-content:center; gap:5px; margin-top:10px; width:100%; padding:8px 8px; border-radius:999px; background:rgba(10, 18, 21, 0.88); border:1.5px solid #d9ff8d; color:#d9ff8d; font-size:11px; font-weight:900; text-transform:uppercase; letter-spacing:.03em; backdrop-filter:blur(6px); box-shadow:0 8px 20px rgba(0,0,0,.5); transition:all .15s ease; white-space:nowrap; overflow:hidden; text-overflow:ellipsis; }
      .ut-special-buy .ut-coin-img { width:15px; height:15px; flex-shrink:0; margin:0; }
      .ut-special-buy:hover:not(:disabled) { background:#d9ff8d; color:#102021; transform:scale(1.03); }
      .ut-special-buy:disabled { opacity:.65; border-color:#6c8a86; color:#b0c4c0; cursor:not-allowed; }
      .ut-event-nav-arrow { position:absolute; top:50%; transform:translateY(-50%) !important; z-index:30; width:44px; height:44px; padding:0 !important; margin:0; border-radius:50%; background:rgba(10,18,21,.88); border:2px solid #d9ff8d; color:#d9ff8d; font-size:26px; line-height:1; display:flex; align-items:center; justify-content:center; cursor:pointer; user-select:none; backdrop-filter:blur(4px); box-shadow:0 6px 18px rgba(0,0,0,.55); }
      .ut-event-nav-arrow:hover { background:#d9ff8d; color:#102021; box-shadow:0 8px 24px rgba(217,255,141,.4); }
      .ut-event-nav-arrow:active { transform:translateY(-50%) scale(0.95) !important; }
      .ut-event-nav-arrow * { pointer-events:none; }
      .ut-event-nav-arrow.prev { left:12px; }
      .ut-event-nav-arrow.next { right:12px; }
      .ut-event-dots { display:flex; justify-content:center; gap:10px; margin-top:12px; }
      .ut-event-dot { padding:7px 14px; border-radius:999px; font-size:12px; font-weight:800; background:#122526; border:1px solid #315c59; color:#9cbab3; cursor:pointer; }
      .ut-event-dot.active { background:#d9ff8d; color:#102021; border-color:#d9ff8d; }
      .ut-club-filters { display:flex; align-items:center; gap:8px; flex-wrap:wrap; }
      .ut-club-select { width:auto; min-width:140px; padding:8px 12px; border-radius:8px; background:#122526; border:1px solid #315c59; color:#f4f7fb; font-size:12px; font-weight:800; outline:none; cursor:pointer; }
      .ut-club-select:hover, .ut-club-select:focus { border-color:#d9ff8d; }
      .ut-sort-btn { padding:8px 12px; border-radius:8px; background:#122526; border:1px solid #315c59; color:#9cbab3; font-size:12px; font-weight:800; cursor:pointer; display:inline-flex; align-items:center; gap:5px; transition:all .15s ease; }
      .ut-sort-btn:hover { border-color:#d9ff8d; color:#fff; }
      .ut-sort-btn.active { background:#d9ff8d; border-color:#d9ff8d; color:#102021; }
      .ut-coin-img { width:16px; height:16px; vertical-align:-2px; object-fit:contain; margin-right:2px; }
      .ut-controls-backdrop { position:fixed; inset:0; z-index:260; display:grid; place-items:center; padding:16px; background:rgba(2,8,10,.86); backdrop-filter:blur(4px); }
      .ut-controls-modal { position:relative; width:min(760px, 100%); max-height:90vh; overflow-y:auto; padding:24px; background:linear-gradient(160deg, #102021 0%, #0a1517 100%); border:2px solid #d9ff8d; border-radius:16px; box-shadow:0 24px 80px rgba(0,0,0,.75); color:#f4f7fb; }
      .ut-controls-header { display:flex; align-items:center; justify-content:space-between; gap:12px; padding-bottom:14px; margin-bottom:18px; border-bottom:1px solid #285050; }
      .ut-controls-header h3 { margin:0; font-size:22px; color:#d9ff8d; letter-spacing:.04em; text-transform:uppercase; }
      .ut-controls-header p { margin:4px 0 0; font-size:12px; color:#9cbab3; }
      .ut-controls-grid { display:grid; grid-template-columns:repeat(2, minmax(0, 1fr)); gap:14px; }
      .ut-control-card { background:#132628; border:1px solid #315c59; border-radius:12px; padding:14px; display:flex; flex-direction:column; gap:10px; }
      .ut-control-card.full { grid-column:1 / -1; }
      .ut-control-card-title { font-size:11px; font-weight:900; text-transform:uppercase; letter-spacing:.08em; color:#d9ff8d; }
      .ut-control-row { display:flex; align-items:center; justify-content:space-between; gap:12px; padding:8px 10px; border-radius:8px; background:#0d1b1d; border:1px solid #224241; }
      .ut-control-desc strong { display:block; font-size:13px; color:#fff; }
      .ut-control-desc span { display:block; font-size:11px; color:#9cbab3; margin-top:2px; }
      .ut-kbd { display:inline-flex; align-items:center; justify-content:center; min-width:34px; height:32px; padding:0 10px; border-radius:7px; background:linear-gradient(180deg, #1e3a3c, #102021); border:1px solid #4c7c77; border-bottom:3px solid #d9ff8d; color:#f4f7fb; font-family:inherit; font-size:12px; font-weight:900; box-shadow:0 3px 8px rgba(0,0,0,.45); white-space:nowrap; }
      .ut-kbd-wasd { display:grid; grid-template-columns:repeat(3, 34px); gap:4px; justify-content:center; }
      .ut-kbd-wasd .empty { visibility:hidden; }
      .ut-controls-move-wrap { display:flex; align-items:center; justify-content:space-around; gap:16px; flex-wrap:wrap; padding:6px 0; }
      .ut-controls-tips { display:grid; grid-template-columns:repeat(3, minmax(0, 1fr)); gap:8px; margin-top:14px; }
      .ut-control-tip { padding:9px 10px; border-radius:8px; background:#0d1b1d; border:1px dashed #315c59; font-size:11px; color:#cfe1ff; text-align:center; }
      .ut-control-tip strong { display:block; color:#d9ff8d; font-size:12px; margin-bottom:2px; }
      @media (max-width:640px) { .ut-controls-grid, .ut-controls-tips { grid-template-columns:1fr; } }
      .ut-play-wrap { position:relative; padding-bottom:68px; }
      .ut-perf-fab { position:fixed; right:32px; bottom:32px; z-index:90; padding:12px 20px; border-radius:999px; background:linear-gradient(135deg, #d9ff8d, #46d39a); color:#102021; border:2px solid #102021; font-size:14px; font-weight:900; text-transform:uppercase; letter-spacing:.06em; box-shadow:0 12px 30px rgba(0,0,0,.55); cursor:pointer; display:inline-flex; align-items:center; gap:8px; transition:transform .15s ease, box-shadow .15s ease; }
      .ut-perf-fab:hover { transform:translateY(-2px); box-shadow:0 16px 36px rgba(217,255,141,.38); }
      .ut-perf-header-controls { display:flex; align-items:center; gap:8px; flex-wrap:wrap; justify-content:flex-end; margin-left:auto; }
      #ut-perf-search.ut-perf-search { width:175px !important; max-width:175px !important; min-width:0 !important; flex:0 0 175px !important; padding:7px 11px; border-radius:8px; background:#0a1517; border:1px solid #315c59; color:#fff; font-size:12px; box-sizing:border-box; }
      .ut-perf-header-controls .ut-sort-btn { white-space:nowrap !important; flex:0 0 auto !important; }
      .ut-perf-tabs { display:grid; grid-template-columns:repeat(2, minmax(140px, 190px)); gap:4px; width:fit-content; margin:0 auto 16px; padding:4px; background:#0c181a; border:1px solid #315c59; border-radius:999px; box-shadow:0 6px 18px rgba(0,0,0,.35); }
      .ut-perf-tab { padding:9px 18px; border-radius:999px; background:transparent; border:0; color:#9cbab3; font-size:12px; font-weight:900; text-transform:uppercase; letter-spacing:.06em; cursor:pointer; transition:all .16s ease; text-align:center; }
      .ut-perf-tab:hover { color:#fff; }
      .ut-perf-tab.active { background:#d9ff8d; color:#102021; box-shadow:0 4px 12px rgba(217,255,141,.28); }
      .ut-perf-search::placeholder { color:#7f9e99; }
      .ut-perf-cats { display:flex; gap:6px; flex-wrap:wrap; margin-bottom:12px; }
      .ut-perf-cat { padding:6px 11px; border-radius:999px; background:#122526; border:1px solid #315c59; color:#9cbab3; font-size:11px; font-weight:800; cursor:pointer; }
      .ut-perf-cat.active { background:rgba(217,255,141,.18); border-color:#d9ff8d; color:#d9ff8d; }
      .ut-perf-table-wrap { width:100%; overflow-x:auto; border:1px solid #315c59; border-radius:12px; background:#102021; }
      .ut-perf-table { width:100%; border-collapse:collapse; font-size:12px; min-width:640px; }
      .ut-perf-table th, .ut-perf-table td { padding:9px 10px; border-bottom:1px solid #1e3b3a; text-align:center; white-space:nowrap; }
      .ut-perf-table th { background:#0c181a; color:#9cbab3; font-size:11px; font-weight:800; text-transform:uppercase; letter-spacing:.04em; position:sticky; top:0; z-index:2; }
      .ut-perf-table th.sortable { cursor:pointer; user-select:none; transition:color .15s ease, background .15s ease; }
      .ut-perf-table th.sortable:hover { color:#fff; background:#14282a; }
      .ut-perf-table th.active-sort { color:#102021; background:#d9ff8d; }
      .ut-perf-table td.player-col, .ut-perf-table th.player-col { text-align:left; position:sticky; left:0; background:#102021; z-index:1; border-right:1px solid #244745; }
      .ut-perf-table th.player-col { background:#0c181a; z-index:3; }
      .ut-perf-table tbody tr { cursor:pointer; transition:background .12s ease; }
      .ut-perf-table tbody tr:hover td { background:#162d2f; }
      .ut-perf-player { display:flex; align-items:center; gap:9px; }
      .ut-perf-rank { width:20px; font-size:11px; font-weight:900; color:#7f9e99; text-align:center; }
      .ut-perf-rank.top1 { color:#f4c542; }
      .ut-perf-rank.top2 { color:#d2dce6; }
      .ut-perf-rank.top3 { color:#e09a5b; }
      .ut-perf-thumb { width:26px; height:38px; object-fit:cover; border-radius:4px; border:1px solid #37605c; flex-shrink:0; }
      .ut-perf-name { font-weight:800; color:#fff; }
      .ut-perf-sub { font-size:10px; color:#9cbab3; }
      .ut-attr-pill { display:inline-block; min-width:30px; padding:3px 6px; border-radius:6px; font-weight:900; font-size:11px; }
      .ut-attr-pill.elite { background:rgba(46,255,123,.18); color:#2eff7b; border:1px solid rgba(46,255,123,.4); }
      .ut-attr-pill.high { background:rgba(217,255,141,.16); color:#d9ff8d; border:1px solid rgba(217,255,141,.35); }
      .ut-attr-pill.mid { background:rgba(255,180,84,.16); color:#ffb454; border:1px solid rgba(255,180,84,.35); }
      .ut-attr-pill.low { background:rgba(255,123,114,.14); color:#ff8b7b; border:1px solid rgba(255,123,114,.3); }
      .ut-market-tabs { display:flex; align-items:flex-end; gap:26px; margin:0 0 20px; padding:0 4px; border-bottom:1.5px solid #244745; }
      .ut-market-tab { position:relative; padding:10px 6px 12px; background:transparent !important; border:0 !important; border-radius:8px 8px 0 0; box-shadow:none !important; color:#7f9e99; font-size:14px; font-weight:900; text-transform:uppercase; letter-spacing:.08em; cursor:pointer; transition:color .16s ease, background .16s ease; display:inline-flex; align-items:center; justify-content:center; gap:8px; }
      .ut-market-tab::after { content:''; position:absolute; left:0; right:0; bottom:-1.5px; height:3px; border-radius:3px 3px 0 0; background:transparent; transition:background .18s ease, box-shadow .18s ease, transform .18s ease; transform:scaleX(.6); }
      .ut-market-tab:hover { color:#e2f1ee; }
      .ut-market-tab:hover::after { background:rgba(217,255,141,.35); transform:scaleX(1); }
      .ut-market-tab.active { color:#d9ff8d; background:linear-gradient(180deg, transparent 35%, rgba(217,255,141,.09) 100%) !important; }
      .ut-market-tab.active::after { background:#d9ff8d; box-shadow:0 0 12px rgba(217,255,141,.65); transform:scaleX(1); }
      .ut-badge-count { display:inline-flex; align-items:center; justify-content:center; min-width:18px; height:18px; padding:0 5px; border-radius:999px; background:#ff6b6b; color:#fff; font-size:10px; font-weight:900; }
      .ut-daily-timer { display:inline-flex; align-items:center; gap:7px; padding:7px 12px; border-radius:999px; background:#0c181a; border:1px solid #315c59; color:#c0d4d0; font-size:12px; font-weight:700; white-space:nowrap; }
      .ut-daily-timer strong { color:#d9ff8d; font-variant-numeric:tabular-nums; }
      .ut-daily-grid { display:grid; grid-template-columns:repeat(4, minmax(0, 1fr)); gap:16px; }
      .ut-daily-card { position:relative; padding:12px; border-radius:14px; background:linear-gradient(180deg, #152b2d 0%, #0e1e20 100%); border:1.5px solid #37605c; display:flex; flex-direction:column; transition:transform .16s ease, box-shadow .16s ease, border-color .16s ease; cursor:pointer; }
      .ut-daily-card:hover { transform:translateY(-4px); border-color:#d9ff8d; box-shadow:0 14px 30px rgba(0,0,0,.5); }
      .ut-daily-card.tier-gold { border-color:rgba(244,197,66,.75); box-shadow:0 8px 24px rgba(244,197,66,.12); }
      .ut-daily-card.tier-silver { border-color:rgba(195,214,230,.55); }
      .ut-daily-card.tier-bronze { border-color:rgba(205,137,88,.55); }
      .ut-daily-tier-tag { position:absolute; top:10px; right:10px; padding:3px 8px; border-radius:999px; font-size:10px; font-weight:900; text-transform:uppercase; letter-spacing:.05em; background:rgba(10,18,21,.88); border:1px solid #37605c; color:#c0d4d0; }
      .ut-daily-card.tier-gold .ut-daily-tier-tag { color:#f4c542; border-color:rgba(244,197,66,.55); }
      .ut-daily-card.tier-silver .ut-daily-tier-tag { color:#d2dce6; border-color:rgba(210,220,230,.45); }
      .ut-daily-card.tier-bronze .ut-daily-tier-tag { color:#e09a5b; border-color:rgba(224,154,91,.45); }
      .ut-daily-card > img { display:block; width:100%; aspect-ratio:2 / 3; object-fit:contain; border-radius:8px; }
      .ut-daily-card button { width:100%; margin-top:10px; padding:9px; border-radius:8px; font-size:12px; font-weight:900; display:inline-flex; align-items:center; justify-content:center; gap:5px; }
      .ut-daily-card button .ut-coin-img { width:15px; height:15px; margin:0; }
      .ut-daily-card button:disabled { cursor:not-allowed; opacity:.55; }
      .ut-trade-bar { display:flex; align-items:center; justify-content:space-between; gap:10px; flex-wrap:wrap; margin-bottom:16px; padding:10px 12px; background:#102021; border:1px solid #315c59; border-radius:12px; }
      .ut-trade-subtabs { display:flex; gap:8px; flex-wrap:wrap; }
      .ut-trade-subtab { padding:8px 13px; border-radius:8px; background:#132628; border:1px solid #315c59; color:#9cbab3; font-size:12px; font-weight:800; cursor:pointer; display:inline-flex; align-items:center; gap:6px; }
      .ut-trade-subtab.active { background:rgba(217,255,141,.18); border-color:#d9ff8d; color:#d9ff8d; }
      .ut-trade-grid { display:grid; grid-template-columns:repeat(auto-fill, minmax(210px, 1fr)); gap:14px; }
      .ut-trade-card { background:#132628; border:1px solid #37605c; border-radius:12px; padding:12px; display:flex; flex-direction:column; gap:9px; transition:border-color .15s ease, transform .15s ease; }
      .ut-trade-card:hover { border-color:#d9ff8d; transform:translateY(-2px); }
      .ut-trade-card-head { display:flex; align-items:center; justify-content:space-between; gap:6px; font-size:11px; color:#9cbab3; }
      .ut-trade-card-head strong { color:#fff; font-size:12px; }
      .ut-trade-card-img { display:block; width:100%; max-width:155px; margin:0 auto; aspect-ratio:2 / 3; object-fit:contain; border-radius:6px; cursor:pointer; }
      .ut-trade-card-meta { display:flex; justify-content:space-between; align-items:center; font-size:11px; color:#9cbab3; padding:5px 8px; border-radius:7px; background:#0d1b1d; }
      .ut-trade-card-meta strong { color:#d9ff8d; }
      .ut-trade-section-title { margin:18px 0 10px; font-size:13px; font-weight:900; text-transform:uppercase; letter-spacing:.06em; color:#d9ff8d; display:flex; align-items:center; gap:8px; }
      .ut-offer-list { display:grid; gap:12px; }
      .ut-offer-card { background:#102021; border:1px solid #315c59; border-radius:12px; padding:14px; display:flex; flex-direction:column; gap:12px; }
      .ut-offer-card.needs-action { border-color:#d9ff8d; box-shadow:0 0 18px rgba(217,255,141,.12); }
      .ut-offer-head { display:flex; align-items:center; justify-content:space-between; gap:10px; flex-wrap:wrap; font-size:12px; color:#9cbab3; }
      .ut-offer-head strong { color:#fff; }
      .ut-offer-status { padding:3px 9px; border-radius:999px; font-size:11px; font-weight:800; text-transform:uppercase; letter-spacing:.04em; }
      .ut-offer-status.pending { background:rgba(255,180,84,.18); color:#ffb454; border:1px solid rgba(255,180,84,.45); }
      .ut-offer-status.accepted { background:rgba(46,255,123,.16); color:#2eff7b; border:1px solid rgba(46,255,123,.4); }
      .ut-offer-status.declined { background:rgba(255,107,107,.16); color:#ff8b7b; border:1px solid rgba(255,107,107,.4); }
      .ut-offer-body { display:grid; grid-template-columns:1fr auto 1fr; align-items:center; gap:12px; }
      .ut-offer-side { display:flex; align-items:center; gap:10px; padding:10px; border-radius:10px; background:#132628; border:1px solid #264947; min-width:0; }
      .ut-offer-side > img { width:46px; height:68px; object-fit:contain; border-radius:5px; flex-shrink:0; cursor:pointer; }
      .ut-offer-coins-pill .ut-coin-img { width:15px; height:15px; margin:0; flex-shrink:0; }
      .ut-offer-side-info { min-width:0; }
      .ut-offer-side-label { font-size:10px; color:#9cbab3; text-transform:uppercase; letter-spacing:.05em; }
      .ut-offer-side-name { font-size:13px; font-weight:900; color:#fff; }
      .ut-offer-coins-pill { display:inline-flex; align-items:center; gap:4px; margin-top:4px; padding:3px 8px; border-radius:999px; background:#0b1719; border:1px solid #37605c; color:#d9ff8d; font-size:11px; font-weight:900; }
      .ut-offer-arrow { font-size:20px; font-weight:900; color:#d9ff8d; text-align:center; }
      .ut-offer-actions { display:flex; gap:8px; flex-wrap:wrap; justify-content:flex-end; }
      .ut-btn-accept { background:#2ecc71 !important; border:1px solid #2ecc71 !important; color:#09170f !important; font-weight:900; border-radius:8px; padding:8px 14px; font-size:12px; cursor:pointer; }
      .ut-btn-counter { background:#f39c12 !important; border:1px solid #f39c12 !important; color:#1c1100 !important; font-weight:900; border-radius:8px; padding:8px 14px; font-size:12px; cursor:pointer; }
      .ut-btn-decline { background:#e74c3c !important; border:1px solid #e74c3c !important; color:#fff !important; font-weight:900; border-radius:8px; padding:8px 14px; font-size:12px; cursor:pointer; }
      .ut-btn-accept:hover, .ut-btn-counter:hover, .ut-btn-decline:hover { filter:brightness(1.1); transform:translateY(-1px); }
      .ut-trade-form-row { display:grid; gap:8px; margin-top:14px; padding:12px; background:#0c181a; border:1px solid #315c59; border-radius:10px; }
      .ut-trade-form-row label { font-size:12px; font-weight:800; color:#cfe1ff; }
      .ut-trade-form-row input, .ut-trade-form-row select { background:#132628; border:1px solid #37605c; color:#fff; border-radius:8px; padding:8px 10px; font-size:13px; }
      .ut-trade-pick-grid { display:grid; grid-template-columns:repeat(auto-fill, minmax(115px, 1fr)); gap:10px; margin-top:10px; max-height:290px; overflow-y:auto; padding:4px; }
      .ut-trade-pick { padding:7px; border-radius:9px; background:#132628; border:1.5px solid #315c59; cursor:pointer; text-align:center; transition:all .14s ease; }
      .ut-trade-pick:hover { border-color:#9cbab3; }
      .ut-trade-pick.selected { border-color:#d9ff8d; background:rgba(217,255,141,.14); box-shadow:0 0 12px rgba(217,255,141,.22); }
      .ut-trade-pick img { display:block; width:100%; aspect-ratio:2 / 3; object-fit:contain; border-radius:5px; }
      .ut-trade-pick span { display:block; margin-top:5px; font-size:11px; font-weight:800; color:#fff; white-space:nowrap; overflow:hidden; text-overflow:ellipsis; }
      .ut-trade-hint { font-size:11px; color:#9cbab3; }
      .ut-trade-hint.warn { color:#ffb454; font-weight:700; }
      @media (max-width:860px) { .ut-daily-grid { grid-template-columns:repeat(2, minmax(0, 1fr)); } .ut-offer-body { grid-template-columns:1fr; } }
      .sim-reward-row { display:flex; align-items:center; gap:10px; flex-wrap:wrap; margin-top:12px; font-weight:700; color:#dfeaff; }
      .sim-reward-toggle { padding:4px 10px; border-radius:999px; background:#132628; border:1px solid #37605c; color:#d9ff8d; font-size:11px; font-weight:800; cursor:pointer; display:inline-flex; align-items:center; gap:5px; transition:all .15s ease; }
      .sim-reward-toggle:hover { border-color:#d9ff8d; background:#193436; }
      .sim-reward-breakdown { margin-top:10px; padding:12px 14px; border-radius:10px; background:#0c181a; border:1px solid #315c59; max-width:440px; display:grid; gap:6px; font-size:12px; }
      .sim-reward-breakdown[hidden] { display:none; }
      .sim-reward-line { display:flex; justify-content:space-between; align-items:center; gap:12px; color:#c0d4d0; }
      .sim-reward-line .val { font-weight:800; font-variant-numeric:tabular-nums; }
      .sim-reward-line .val.pos { color:#46d39a; }
      .sim-reward-line .val.neg { color:#ff8b7b; }
      .sim-reward-line .val.mult { color:#d9ff8d; }
      .sim-reward-line.total { margin-top:4px; padding-top:8px; border-top:1px solid #285050; color:#fff; font-size:13px; font-weight:900; }
       /* === UNIFICACIÓN ESTÉTICA ULTIMATE CLUB (VERDE OSCURO + LIMA) === */
      .sim-config label { color:#9cbab3; font-size:11px; font-weight:800; text-transform:uppercase; letter-spacing:.06em; }
      .sim-config select,
      .ut-shell select,
      .sim-shell select {
        background:#122526 !important;
        border:1px solid #315c59 !important;
        color:#f4f7fb !important;
        border-radius:10px;
        padding:9px 12px;
        font-size:13px;
        font-weight:700;
        outline:none;
        cursor:pointer;
        transition:border-color .15s ease, background .15s ease, box-shadow .15s ease;
      }
      .sim-config select:hover,
      .ut-shell select:hover,
      .sim-shell select:hover,
      .sim-config select:focus,
      .ut-shell select:focus,
      .sim-shell select:focus {
        border-color:#d9ff8d !important;
        background:#162e30 !important;
        box-shadow:0 0 0 2px rgba(217,255,141,.14);
      }
      .ut-shell select option,
      .sim-shell select option {
        background:#102021;
        color:#f4f7fb;
      }

      .sim-action-button,
      .ut-auth button:not(.ut-primary) {
        background:#122526 !important;
        border:1px solid #315c59 !important;
        color:#e2f1ee !important;
        border-radius:10px;
        padding:9px 14px;
        font-size:12px;
        font-weight:800;
        cursor:pointer;
        transition:border-color .15s ease, background .15s ease, color .15s ease, transform .12s ease;
      }
      .sim-action-button:hover:not(:disabled),
      .ut-auth button:not(.ut-primary):hover:not(:disabled) {
        border-color:#d9ff8d !important;
        background:#183335 !important;
        color:#d9ff8d !important;
        transform:translateY(-1px);
      }
      .sim-action-button:disabled {
        opacity:.5;
        cursor:not-allowed;
        transform:none;
      }
      .sim-action-button.primary {
        background:#d9ff8d !important;
        border-color:#d9ff8d !important;
        color:#102021 !important;
      }
      .sim-action-button.primary:hover:not(:disabled) {
        background:#e6ffb3 !important;
        color:#102021 !important;
      }

      .sim-pill {
        background:#132628 !important;
        border:1px solid #315c59 !important;
        color:#c0d4d0 !important;
      }
      .sim-boxscore-team {
        background:#0c181a !important;
        border-color:#315c59 !important;
      }
      .sim-boxscore-team + .sim-boxscore-team {
        border-top-color:#37605c !important;
      }
      .sim-boxscore th { color:#9cbab3 !important; }
      .sim-boxscore th, .sim-boxscore td { border-bottom-color:#1e3b3a !important; }
      .sim-result-player {
        background:#132628 !important;
        border-color:#315c59 !important;
      }
      .sim-result-player.winner {
        background:#173133 !important;
        border-color:#d9ff8d !important;
      }
      /* 1. Botones principales iluminados (Iniciar partido, Guardar, Publicar...) */
      .sim-action-button.ut-primary,
      .sim-action-button.primary {
        background:#d9ff8d !important;
        border-color:#d9ff8d !important;
        color:#102021 !important;
      }
      .sim-action-button.ut-primary:hover:not(:disabled),
      .sim-action-button.primary:hover:not(:disabled) {
        background:#e6ffb3 !important;
        border-color:#e6ffb3 !important;
        color:#102021 !important;
      }

      /* 2. Velocidad x2 en el Play-by-Play */
      .sim-action-button.speed-x2 {
        background:rgba(217,255,141,.22) !important;
        border-color:#9ec95b !important;
        color:#d9ff8d !important;
      }

      /* 3. Recuadro iluminado del equipo ganador en el Box Score final */
      .sim-boxscore-team.winner {
        border:1.5px solid #46d39a !important;
        background:linear-gradient(135deg, rgba(70,211,154,.24), #0c181a 60%) !important;
        box-shadow:0 0 20px rgba(70,211,154,.18), inset 0 0 0 1px rgba(70,211,154,.28) !important;
      }
      .sim-boxscore-team.loser {
        border-color:rgba(255,116,104,.55) !important;
        background:linear-gradient(135deg, rgba(255,116,104,.12), #0c181a 60%) !important;
      }
      /* === MODO TORNEOS === */
     .ut-play-mode-grid { display:grid; grid-template-columns:repeat(2, minmax(0, 1fr)); gap:12px; margin-bottom:20px; }
      .ut-play-mode-card { position:relative; text-align:left; padding:14px 16px; border-radius:12px; background:#0d1c1e; border:1.5px solid #284c4a; border-left:4px solid #315c59; color:#c0d4d0; cursor:pointer; transition:all .16s ease; display:flex; flex-direction:column; gap:3px; }
      .ut-play-mode-card:hover { border-color:#4c7c77; background:#122526; color:#fff; }
      .ut-play-mode-card.active { background:linear-gradient(135deg, rgba(217,255,141,.13), #102021 70%); border-color:#d9ff8d; border-left:4px solid #d9ff8d; box-shadow:0 8px 24px rgba(217,255,141,.12); }
      .ut-play-mode-card strong { font-size:15px; font-weight:900; text-transform:uppercase; letter-spacing:.05em; color:#e2f1ee; }
      .ut-play-mode-card.active strong { color:#d9ff8d; }
      .ut-play-mode-card span { font-size:12px; color:#8faeaa; }
      .ut-tourney-step-bonus { font-size:10px; font-weight:800; color:#9cbab3; display:inline-flex; align-items:center; gap:3px; }
      .ut-tourney-step-bonus .ut-coin-img { width:12px; height:12px; margin:0; }
      @media (max-width:600px) { .ut-play-mode-grid { grid-template-columns:1fr; } }
      .ut-play-mode-tab:hover { color:#fff; }
      .ut-play-mode-tab.active { background:#d9ff8d; color:#102021; box-shadow:0 4px 12px rgba(217,255,141,.28); }
      .ut-tourney-list { display:grid; grid-template-columns:repeat(auto-fill, minmax(300px, 1fr)); gap:16px; }
      .ut-tourney-card { background:linear-gradient(155deg, #152b2d 0%, #0d1c1e 100%); border:1.5px solid #37605c; border-radius:14px; padding:18px; display:flex; flex-direction:column; gap:12px; transition:transform .16s ease, border-color .16s ease, box-shadow .16s ease; }
      .ut-tourney-card:hover { transform:translateY(-3px); border-color:#d9ff8d; box-shadow:0 14px 32px rgba(0,0,0,.45); }
      .ut-tourney-card.is-completed { opacity:.78; border-color:#46d39a; }
      .ut-tourney-head { display:flex; justify-content:space-between; align-items:flex-start; gap:10px; }
      .ut-tourney-head h3 { margin:0; font-size:20px; color:#fff; }
      .ut-tourney-badge { padding:4px 10px; border-radius:999px; font-size:10px; font-weight:900; text-transform:uppercase; letter-spacing:.05em; white-space:nowrap; }
      .ut-tourney-badge.active { background:rgba(217,255,141,.16); color:#d9ff8d; border:1px solid rgba(217,255,141,.45); }
      .ut-tourney-badge.progress { background:rgba(255,180,84,.18); color:#ffb454; border:1px solid rgba(255,180,84,.45); }
      .ut-tourney-badge.completed { background:rgba(70,211,154,.18); color:#46d39a; border:1px solid rgba(70,211,154,.45); }
      .ut-tourney-rules { display:flex; flex-wrap:wrap; gap:6px; }
      .ut-tourney-rule { padding:4px 9px; border-radius:7px; background:#0b1719; border:1px solid #284c4a; color:#c0d4d0; font-size:11px; font-weight:800; }
      .ut-tourney-prizes { padding:10px 12px; border-radius:10px; background:#0b1719; border:1px dashed #315c59; font-size:12px; color:#c0d4d0; display:grid; gap:4px; }
      .ut-tourney-prizes strong { color:#d9ff8d; }
      .ut-tourney-track { display:grid; grid-template-columns:repeat(5, 1fr); align-items:center; gap:6px; margin:16px 0 20px; padding:16px 12px; background:#0c181a; border:1px solid #315c59; border-radius:14px; position:relative; }
      .ut-tourney-step { position:relative; display:flex; flex-direction:column; align-items:center; text-align:center; gap:6px; z-index:2; }
      .ut-tourney-step:not(:last-child)::after { content:''; position:absolute; top:20px; left:50%; width:100%; height:3px; background:#234240; z-index:-1; }
      .ut-tourney-step.done:not(:last-child)::after { background:#46d39a; }
      .ut-tourney-node { width:40px; height:40px; border-radius:50%; display:grid; place-items:center; background:#132628; border:2px solid #37605c; color:#9cbab3; font-size:14px; font-weight:900; transition:all .2s ease; }
      .ut-tourney-step.done .ut-tourney-node { background:#46d39a; border-color:#46d39a; color:#09170f; }
      .ut-tourney-step.current .ut-tourney-node { background:#d9ff8d; border-color:#d9ff8d; color:#102021; box-shadow:0 0 18px rgba(217,255,141,.5); transform:scale(1.1); }
      .ut-tourney-step.trophy .ut-tourney-node { font-size:20px; border-color:#f4c542; color:#f4c542; }
      .ut-tourney-step.trophy.done .ut-tourney-node { background:#f4c542; color:#1c1400; box-shadow:0 0 22px rgba(244,197,66,.55); }
      .ut-tourney-step-label { font-size:11px; font-weight:800; color:#e2f1ee; }
      .ut-tourney-step-bonus { font-size:10px; font-weight:800; color:#9cbab3; }
      .ut-tourney-step.current .ut-tourney-step-bonus, .ut-tourney-step.done .ut-tourney-step-bonus { color:#d9ff8d; }
      .ut-tourney-banner { margin-top:12px; padding:12px 14px; border-radius:10px; background:linear-gradient(135deg, rgba(217,255,141,.14), #0c181a); border:1px solid #d9ff8d; color:#f4f7fb; font-size:13px; display:flex; align-items:center; justify-content:space-between; gap:12px; flex-wrap:wrap; }
      .ut-tourney-banner.lost { background:linear-gradient(135deg, rgba(255,116,104,.14), #0c181a); border-color:#ff8b7b; }
      .ut-reward-pack-wrap { perspective:1000px; display:flex; justify-content:center; margin:20px 0; }
      .ut-reward-flip { width:210px; height:315px; position:relative; transform-style:preserve-3d; transition:transform .8s cubic-bezier(.22,1,.36,1); cursor:pointer; }
      .ut-reward-flip.is-flipped { transform:rotateY(180deg); cursor:default; }
      .ut-reward-face { position:absolute; inset:0; backface-visibility:hidden; border-radius:12px; display:flex; flex-direction:column; align-items:center; justify-content:center; }
      .ut-reward-front { background:linear-gradient(145deg, #1b3b3d, #0c181a); border:2px solid #f4c542; box-shadow:0 16px 40px rgba(244,197,66,.28); color:#f4c542; text-align:center; padding:16px; }
      .ut-reward-front span { font-size:48px; margin-bottom:10px; }
      .ut-reward-front strong { font-size:14px; text-transform:uppercase; letter-spacing:.08em; }
      .ut-reward-front small { margin-top:6px; color:#c0d4d0; font-size:11px; }
      .ut-reward-back { transform:rotateY(180deg); background:#0a1215; border:2px solid #d9ff8d; box-shadow:0 16px 45px rgba(217,255,141,.35); overflow:hidden; }
      .ut-reward-back img { width:100%; height:100%; object-fit:contain; }
      @media (max-width:640px) { .ut-tourney-track { grid-template-columns:repeat(5, minmax(56px, 1fr)); overflow-x:auto; } }  
    `;

    if (!document.getElementById('sim-style-root')) {
      const simStyle = document.createElement('style');
      simStyle.id = 'sim-style-root';
      simStyle.textContent = SIMULATION_CSS;
      document.head.appendChild(simStyle);
    }

    const simulationState = {
      phase: 'lobby',
      teams: { A: [], B: [] },
      score: { A: 0, B: 0 },
      possession: 'A',
      activePlayer: null,
      messageQueue: [],
      messageTimeout: null,
      userTurn: false,
      winner: null,
      matchups: { A: {}, B: {} },
      mismatchActive: false,
      boxScore: {},
      currentEvent: '',
      matchOver: false,
      pendingCpuTimeout: null,
      pendingFinishTimeout: null,
      pendingFollowupTimeout: null,
      accessGranted: true,
      accessError: '',
      settings: { format: '3vs3', winScore: SIMULATION_WIN_SCORE, shotMode: 'classic' },
      clubView: 'club',
      leaveRequested: false
      ,rewardApplied: false,
      previewTeamB: [],
      selectedTeamA: [],
      statsRecorded: false,
      selectionFormat: null,
      marketIndex: 0,
      marketSubView: 'buy',      // 'buy' | 'trades'
      tradeSubView: 'explore',   // 'explore' | 'my'
      specialEventIndex: 0, // <-- 0 = TOTW (Jugadores de la semana), 1 = Record Breaker
      lineupFormat: '5vs5', // <-- Formato activo en la pizarra de Mi Quinteto
      lineupDraft: null,      // <-- Borrador temporal de la pizarra
      lineupDirty: false,     // <-- Indica si hay cambios sin guardar
      clubFilterTier: 'all',     // <-- 'all' | 'bronze' | 'silver' | 'gold' | 'special'
      clubSortBy: 'overallDesc', // <-- 'overallDesc' | 'overallAsc' | 'alpha'
      perfTab: 'stats',          // 'stats' | 'attributes'
      perfDefaultSort: 'overallDesc', // 'overallDesc' | 'alpha'
      perfStatSort: null,        // clave de estadística activa o null (orden por defecto)
      perfAttrCat: 'all',        // 'all' | 'finalizacion' | 'tiro' | 'pase' | 'defensa' | 'rebote' | 'fisico'
      perfAttrSort: null,        // clave de atributo activa o null (orden por defecto)
      perfSearch: '',            // buscador de jugadores en Rendimiento
      canvas: null,
      pendingCanvasCountdown: false,
      // --- CONTROL DEL RELOJ DE POSESIÓN ---
      shotClock: 24,            // Segundos restantes en el Canvas
      shotClockLimit: 24,       // Límite de inicio (24 o 14)
      pbpActionsCount: 0,       // Contador de acciones de la CPU en PBP
      pbpActionsLimit: 8,        // Máximo de acciones permitidas (8 inicial, 5 en rebote ofensivo)
      pbpSpeed: 1,                // Velocidad del Play-by-Play (1, 2 o 4)
      playMode: 'quick',           // 'quick' | 'tournament'
      activeTournamentId: null,    // id del torneo abierto en pantalla
      inTournamentMatch: false,    // true mientras se juega un partido de torneo
      tournamentOpponentCache: {}, // fija el rival de la ronda actual para no poder hacer reroll
      tournamentMatchOutcome: null, // resultado devuelto por Supabase tras acabar el partido
      savedQuickSettings: null,
    };

    const clubState = {
      session: null,
      profile: null,
      catalog: ULTIMATE_CARD_CATALOG,
      ownedIds: new Set(),
      ownedAcquiredAt: {},
      playerStats: {},
      savedLineups: { '2vs2': [], '3vs3': [], '4vs4': [], '5vs5': [] }, // <-- Quintetos guardados
      loading: false,
      initialized: false,
      error: '',
      welcomeCards: [],
      welcomePending: false,
      dailyMarketIds: [],
      dailyMarketDate: null,
      tradeHub: { listings: [], my_listings: [], incoming_offers: [], outgoing_offers: [] },
      tradeLoading: false,
      tournaments: {},
    };
    
    function escapeHtml(value) {
      return String(value ?? '').replace(/[&<>'"]/g, character => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', "'": '&#39;', '"': '&quot;' }[character]));
    }

    // Convierte 'Eric_Record_Breaker' -> 'Eric', 'Jamo_MOTM' -> 'Jamo', etc.
    function cleanPlayerName(name) {
      return String(name || '').trim().split('_')[0];
    }

    function cardById(cardId) {
      return clubState.catalog.find(card => card.id === cardId) || ULTIMATE_CARD_CATALOG.find(card => card.id === cardId);
    }

    function cardImage(card) {
      const path = card?.image_path || `cards/${card?.name || 'Eric'}_Card.png`;
      return `${path}?v=2`;
    }

    function drawStarterCardIds() {
      const basePool = ULTIMATE_CARD_CATALOG.filter(card => !card.isSpecial);
      const tiers = {
        bronze: basePool.filter(card => card.overall <= 64),
        silver: basePool.filter(card => card.overall > 64 && card.overall <= 74),
        gold: basePool.filter(card => card.overall > 74)
      };
      const selected = [];
      for (let draw = 0; draw < 2; draw++) {
        const roll = Math.random();
        const tier = roll < 0.60 ? 'bronze' : roll < 0.90 ? 'silver' : 'gold';
        const candidates = tiers[tier].filter(card => !selected.includes(card.id));
        const fallback = basePool.filter(card => !selected.includes(card.id));
        const pool = candidates.length ? candidates : fallback;
        if (pool.length) selected.push(pool[Math.floor(Math.random() * pool.length)].id);
      }
      return selected;
    }

    function getLocalUsers() {
      return JSON.parse(localStorage.getItem('basket-club-users') || '{}');
    }

    function setLocalUsers(users) {
      localStorage.setItem('basket-club-users', JSON.stringify(users));
    }

    function localClubProfile(email = '') {
      const users = getLocalUsers();
      return users[email.toLowerCase()]?.profile || null;
    }

    function saveLocalClub() {
      if (!clubState.profile?.email) return;
      const email = clubState.profile.email.toLowerCase();
      const users = getLocalUsers();
      users[email] = { password: users[email]?.password || '', profile: clubState.profile };
      setLocalUsers(users);
      localStorage.setItem(`basket-club-cards-${email}`, JSON.stringify([...clubState.ownedIds]));
    }

    function hydrateLocalClub(email) {
      clubState.profile = localClubProfile(email);
      clubState.ownedIds = new Set(JSON.parse(localStorage.getItem(`basket-club-cards-${email.toLowerCase()}`) || '[]'));
      clubState.playerStats = JSON.parse(localStorage.getItem(`basket-club-player-stats-${email.toLowerCase()}`) || '{}');
    }

    async function loadClubData() {
      if (!clubState.initialized) clubState.loading = true;
      clubState.error = '';
      if (!supabaseClient) {
        clubState.profile = null;
        clubState.ownedIds = new Set();
        clubState.loading = false;
        clubState.initialized = true;
        return;
      }
      const { data: sessionData } = await supabaseClient.auth.getSession();
      clubState.session = sessionData.session;
      if (!clubState.session) {
        clubState.loading = false;
        clubState.initialized = true;
        return;
      }
      const user = clubState.session.user;
      const cachedStats = JSON.parse(localStorage.getItem(`basket-club-player-stats-${user.id}`) || '{}');
      clubState.playerStats = cachedStats;
      let { data: profile, error: profileError } = await supabaseClient.from('profiles').select('*').eq('id', user.id).maybeSingle();
      if (profileError) clubState.error = profileError.message;
      if (!profile) {
        const isAdmin = (user.email || '').toLowerCase() === ULTIMATE_ADMIN_EMAIL;
        const fallbackProfile = { id: user.id, email: user.email, username: isAdmin ? 'byEriK12' : null, coins: isAdmin ? 999999 : 500, wins: 0, losses: 0 };
        const { data: createdProfile, error: createProfileError } = await supabaseClient.from('profiles').upsert(fallbackProfile).select().single();
        if (createProfileError) { clubState.error = createProfileError.message; }
        profile = createdProfile || fallbackProfile;
      }
      clubState.profile = profile;
      const { data: catalog } = await supabaseClient.from('cards').select('*').order('name');
      const mergedCatalog = catalog?.length ? [...catalog] : [...ULTIMATE_BASE_CATALOG];
      ULTIMATE_SPECIAL_CARDS.forEach(sp => {
        const existingIdx = mergedCatalog.findIndex(c => c.id === sp.id);
        if (existingIdx >= 0) mergedCatalog[existingIdx] = { ...mergedCatalog[existingIdx], ...sp };
        else mergedCatalog.push(sp);
      });
      clubState.catalog = mergedCatalog;
        let { data: owned } = await supabaseClient.from('user_cards').select('card_id, acquired_at').eq('user_id', user.id);      if (!owned?.length) {
        const starterCards = drawStarterCardIds();
        const { error: starterError } = await supabaseClient.from('user_cards').insert(starterCards.map(cardId => ({ user_id: user.id, card_id: cardId })));
        if (starterError && starterError.code !== '23505') clubState.error = starterError.message;
        owned = starterCards.map(card_id => ({ card_id }));
      }
      const { data: savedStats, error: statsError } = await supabaseClient.from('player_stats').select('card_id, stats').eq('user_id', user.id);
      if (statsError && statsError.code !== '42P01') clubState.error = statsError.message;
      if (savedStats?.length) {
        clubState.playerStats = Object.fromEntries(savedStats.map(row => [row.card_id, row.stats]));
      }
      clubState.ownedIds = new Set((owned || []).map(item => item.card_id));
      clubState.ownedAcquiredAt = Object.fromEntries((owned || []).map(item => [item.card_id, item.acquired_at]));
      if (profile.lineups && typeof profile.lineups === 'object') {
        localStorage.setItem(getLineupStorageKey(), JSON.stringify(profile.lineups));
      }
      loadSavedLineups(true);
      // Solo muestra el sobre si es un usuario nuevo (sin username asignado aún) y tiene las 2 cartas iniciales
      const isAdmin = (user.email || '').toLowerCase() === ULTIMATE_ADMIN_EMAIL;
      if (!isAdmin && !profile.username && clubState.ownedIds.size === 2) {
        clubState.welcomeCards = [...clubState.ownedIds];
        clubState.welcomePending = true;
      } else {
        clubState.welcomePending = false;
      }
      
      try {
        const { data: bonusResult } = await supabaseClient.rpc('claim_daily_bonus');
        if (bonusResult && bonusResult.success) {
          profile.coins = bonusResult.new_coins;
          clubState.profile.coins = bonusResult.new_coins;
          alert('🎁 ¡Recompensa diaria! Has recibido 100 monedas por tu primera entrada del día.');
        }
      } catch (e) {
        console.warn('Error al verificar bonus diario:', e);
      }
      
      const { data: userTourneys } = await supabaseClient
        .from('user_tournaments')
        .select('*')
        .eq('user_id', user.id);
      clubState.tournaments = Object.fromEntries((userTourneys || []).map(row => [row.tournament_id, row]));

      await Promise.all([loadDailyMarket(), loadTradeHub()]);
      clubState.loading = false;
      clubState.initialized = true;
    }

    async function signInClub(email, password, register = false) {
      if (!supabaseClient) {
        const cleanEmail = email.trim().toLowerCase();
        if (!cleanEmail || password.length < 6) {
          clubState.error = 'Introduce un email y una contraseña de al menos 6 caracteres.';
          renderSimulationScreen();
          return;
        }
        const users = getLocalUsers();
        if (register) {
          if (users[cleanEmail]) { clubState.error = 'Ya existe una cuenta con ese email.'; renderSimulationScreen(); return; }
          const starterCards = drawStarterCardIds();
          users[cleanEmail] = { password, profile: { username: '', email: cleanEmail, coins: 500, wins: 0, losses: 0 } };
          setLocalUsers(users);
          localStorage.setItem(`basket-club-cards-${cleanEmail}`, JSON.stringify(starterCards));
          clubState.welcomeCards = starterCards;
          clubState.welcomePending = true;
        } else if (!users[cleanEmail]) {
          clubState.error = 'No existe una cuenta con ese email. Crea una cuenta para entrar.';
          renderSimulationScreen();
          return;
        } else if (users[cleanEmail].password !== password) {
          clubState.error = 'La contraseña no es correcta.';
          renderSimulationScreen();
          return;
        }
        sessionStorage.setItem('basket-club-session', cleanEmail);
        hydrateLocalClub(cleanEmail);
        clubState.error = '';
        simulationState.clubView = 'club'; // <-- Vista inicial en Mi Club
        activarPestanaSimulacion();
        renderSimulationScreen();
        return;
      }
      const result = register
        ? await supabaseClient.auth.signUp({ email, password })
        : await supabaseClient.auth.signInWithPassword({ email, password });
      if (result.error) {
        clubState.error = register
          ? result.error.message
          : 'Email o contraseña incorrectos. Si no tienes cuenta, crea una cuenta.';
        renderSimulationScreen();
        return;
      }
      await loadClubData();
      activarPestanaSimulacion();
      renderSimulationScreen();
    }

    async function signOutClub() {
  if (supabaseClient) await supabaseClient.auth.signOut();
  sessionStorage.removeItem('basket-club-session');
  localStorage.removeItem('basket-club-session'); // por si acaso guardas algo en local
  clubState.session = null;
  clubState.profile = null;
  clubState.initialized = false;
  clubState.welcomePending = false;
  
  // Limpia el hash (#access_token=...) y deja la URL en https://basket-app-gray.vercel.app/
  if (window.location.hash) {
    window.history.replaceState(null, '', window.location.pathname);
  }
  
  renderSimulationScreen();
}

    async function saveClubUsername(username) {
      const clean = username.trim();
      if (!clean || !clubState.profile) return;
      const isAdmin = (clubState.profile.email || clubState.session?.user?.email || '').toLowerCase() === ULTIMATE_ADMIN_EMAIL;
      const profile = { ...clubState.profile, username: isAdmin ? 'byEriK12' : clean, coins: isAdmin ? 999999 : clubState.profile.coins };
      if (supabaseClient && clubState.session) {
        const { error } = await supabaseClient.from('profiles').upsert(profile);
        if (error) { clubState.error = error.message; renderSimulationScreen(); return; }
      }
      clubState.profile = profile;
      saveLocalClub();
      simulationState.clubView = 'club';
      renderSimulationScreen();
    }

    async function purchaseClubCard(cardId) {
      const card = cardById(cardId);
      if (!card || clubState.ownedIds.has(cardId) || Number(clubState.profile?.coins || 0) < card.price) return;
      if (!window.confirm(`¿Estás seguro de que quieres fichar a ${cleanPlayerName(card.name)} por ${card.price.toLocaleString('es-ES')} monedas?`)) return;
      if (supabaseClient && clubState.session) {
        const { error } = await supabaseClient.rpc('purchase_card', { requested_card_id: cardId });
        if (error) { clubState.error = error.message; renderSimulationScreen(); return; }
        await loadClubData();
      } else {
        clubState.profile.coins -= card.price;
        clubState.ownedIds.add(cardId);
        saveLocalClub();
      }
      simulationState.selectionFormat = null;
      renderSimulationScreen();
    }

    function showClubCard(cardId) {
      const card = cardById(cardId);
      const stats = getSimulationStats(card?.name);
      const groups = [
        ['finalizacion', 'Finalización', ['tiro_cercano', 'bandeja_en_carrera']],
        ['tiro', 'Tiro', ['tiro_media_distancia', 'triple']],
        ['pase', 'Creación de juego', ['precision_pase', 'manejo_balon']],
        ['defensa', 'Defensa', ['defensa_interior', 'defensa_exterior', 'robo', 'tapon']],
        ['rebote', 'Rebote', ['rebote_ofensivo', 'rebote_defensivo']],
        ['fisico', 'Físico', ['velocidad', 'agilidad', 'fuerza']]
      ];
      const attributes = groups.map(([key, title, names]) => `<div class="type-card attribute-group attribute-group-${key}"><div class="title">${title}</div>${names.map(attribute => `<div class="attribute-row"><div class="attribute-label"><span>${getAttributeLabel(attribute)}</span><strong>${stats[attribute]}</strong></div><div class="attribute-bar" role="progressbar" aria-valuemin="0" aria-valuemax="100" aria-valuenow="${stats[attribute]}"><span style="width:${stats[attribute]}%"></span></div></div>`).join('')}</div>`).join('');
      const modal = document.createElement('div');
      modal.className = 'ut-modal-backdrop';
      const playerStats = clubState.playerStats[card?.id] || {};
      const statRows = [
        ['PTS', playerStats.pointsPerGame], ['AST', playerStats.assistsPerGame], ['REB', playerStats.reboundsPerGame],
        ['TAP', playerStats.blocksPerGame], ['ROB', playerStats.stealsPerGame], ['PER', playerStats.turnoversPerGame],
        ['TC%', playerStats.fieldGoalPercentage], ['3P%', playerStats.threePointPercentage], ['VAL', playerStats.ratingPerGame], ['MVP', playerStats.mvps]
      ].map(([label, value]) => `<div class="ut-game-stat"><span>${label}</span><strong>${value ?? '-'}</strong></div>`).join('');
      modal.innerHTML = `<div class="ut-modal"><button class="ut-close" type="button" aria-label="Cerrar">×</button><div class="ut-card-column"><img src="${cardImage(card)}" alt="${escapeHtml(card.name)}"><div class="ut-stat-heading">Estadísticas por partido</div><div class="ut-game-stats">${statRows}</div></div><div class="ut-profile-attributes">${attributes}</div></div>`;
      modal.addEventListener('click', event => { if (event.target === modal || event.target.closest('.ut-close')) modal.remove(); });
      document.body.appendChild(modal);
    }

    function shuffleArray(list) {
      const clone = [...list];
      for (let i = clone.length - 1; i > 0; i--) {
        const j = Math.floor(Math.random() * (i + 1));
        [clone[i], clone[j]] = [clone[j], clone[i]];
      }
      return clone;
    }

    function clamp(value, min, max) {
      return Math.min(Math.max(value, min), max);
    }

    function getSimulationStats(name) {
      const safeName = String(name || '').trim();
      const data = SIMULATION_PLAYER_ATTRS[safeName] || {};
      return {
        tiro_cercano: data.tiro_cercano || 60,
        bandeja_en_carrera: data.bandeja_en_carrera || 60,
        tiro_media_distancia: data.tiro_media_distancia || 60,
        triple: data.triple || 60,
        precision_pase: data.precision_pase || 60,
        manejo_balon: data.manejo_balon || 60,
        defensa_interior: data.defensa_interior || 60,
        defensa_exterior: data.defensa_exterior || 60,
        robo: data.robo || 60,
        tapon: data.tapon || 60,
        rebote_ofensivo: data.rebote_ofensivo || 60,
        rebote_defensivo: data.rebote_defensivo || 60,
        velocidad: data.velocidad || 60,
        agilidad: data.agilidad || 60,
        fuerza: data.fuerza || 60
      };
    }

    function getBoxScoreKey(team, playerName) {
      return `${team}:${playerName}`;
    }

    function getBoxScoreEntry(team, playerName) {
      return simulationState.boxScore[getBoxScoreKey(team, playerName)];
    }

    function buildSimulationRoster() {
      const format = SIMULATION_FORMAT_OPTIONS.find(option => option.value === simulationState.settings.format);
      const playersPerTeam = format?.playersPerTeam || 3;
      const ownedNames = [...clubState.ownedIds].map(cardId => cardById(cardId)?.name).filter(Boolean);
      const selectedNames = simulationState.selectedTeamA.map(cardId => cardById(cardId)?.name).filter(Boolean);
      const teamA = (selectedNames.length === playersPerTeam ? selectedNames : shuffleArray(ownedNames).slice(0, playersPerTeam));
      const previewTeamB = simulationState.previewTeamB
        .map(name => cardById(norm(name))?.name || name)
        .filter(Boolean);
      const teamB = previewTeamB.length === playersPerTeam
        ? previewTeamB
        : shuffleArray(SIMULATION_POOL).slice(0, playersPerTeam);
      return { teamA, teamB };
    }

    function getTeammates(team) {
      return simulationState.teams[team] || [];
    }

    function getOpponents(team) {
      return team === 'A' ? simulationState.teams.B : simulationState.teams.A;
    }

    function getPlayerPhoto(name) {
      const playerName = String(name || '').trim() || 'Jugador';
      const profile = obtenerPerfil(playerName);
      const fallback = `https://ui-avatars.com/api/?name=${encodeURIComponent((profile.nombreMostrado || playerName).split(/[\s_]+/).slice(0, 2).join(' '))}&background=111826&color=ffffff&size=160`;
      return profile.fotoUrl || fallback;
    }

    function humanizeShotType(shotType) {
      const map = {
        tiro_cercano: 'tiro cercano',
        bandeja_en_carrera: 'bandeja',
        tiro_media_distancia: 'tiro de media distancia',
        triple: 'triple',
        pase: 'pase',
        pick_and_roll: 'pick and roll',
        robo: 'robo',
        tap: 'tapón',
        rebote: 'rebote'
      };
      return map[shotType] || String(shotType || 'acción').replace(/_/g, ' ');
    }

    function getShotPhrase(shotType) {
      const map = {
        tiro_cercano: 'el tiro cercano',
        bandeja_en_carrera: 'la bandeja',
        tiro_media_distancia: 'el tiro de media distancia',
        triple: 'el triple'
      };
      return map[shotType] || `la acción de ${humanizeShotType(shotType)}`;
    }

    function getAttributeLabel(attribute) {
      const labels = {
        tiro_cercano: 'Tiro cercano',
        bandeja_en_carrera: 'Bandeja',
        tiro_media_distancia: 'Tiro de media distancia',
        triple: 'Triple',
        precision_pase: 'Precisión de pase',
        manejo_balon: 'Manejo de balón',
        defensa_interior: 'Defensa interior',
        defensa_exterior: 'Defensa exterior',
        robo: 'Robo',
        tapon: 'Tapón',
        rebote_ofensivo: 'Rebote ofensivo',
        rebote_defensivo: 'Rebote defensivo',
        velocidad: 'Velocidad',
        agilidad: 'Agilidad',
        fuerza: 'Fuerza'
      };
      return labels[attribute] || attribute.replace(/_/g, ' ');
    }

    function toPercent(value) {
      return `${Math.max(0, Math.min(100, Number(value || 0))).toFixed(0)}%`;
    }

    function buildOutcomeText({ successChance = 0, failChance = 0, actionText = '', outcomeText = '' }) {
      const safeSuccess = clamp(Number(successChance) || 0, 0, 100);
      const safeFail = clamp(Number(failChance) || 0, 0, 100);
      return `${actionText}${outcomeText ? ` ${outcomeText}` : ''} <small>(${toPercent(safeSuccess)} acierto · ${toPercent(safeFail)} fallo)</small>`;
    }

    function describeMarcaje(team, playerName) {
      const defender = getDefenderForAttacker(team, playerName);
      if (!defender) return 'Marcaje: sin rival';
      return `${defender} marca a ${playerName}`;
    }

    function getPlayerTooltip(name, includeSummary = true) {
      const stats = getSimulationStats(name);
      const profile = obtenerPerfil(name);
      const rankedAttributes = Object.entries(stats).sort(([, first], [, second]) => second - first);
      const bestAttributes = rankedAttributes.slice(0, 3);
      const worstAttributes = rankedAttributes.slice(-3).reverse();
      const attributeGroups = [
        ['finalizacion', 'Finalización', [['tiro_cercano', 'Tiro cercano'], ['bandeja_en_carrera', 'Bandeja']]],
        ['tiro', 'Tiro', [['tiro_media_distancia', 'Tiro de media distancia'], ['triple', 'Triple']]],
        ['pase', 'Creación de juego', [['precision_pase', 'Precisión de pase'], ['manejo_balon', 'Manejo de balón']]],
        ['defensa', 'Defensa', [['defensa_interior', 'Defensa interior'], ['defensa_exterior', 'Defensa exterior'], ['robo', 'Robo'], ['tapon', 'Tapón']]],
        ['rebote', 'Rebote', [['rebote_ofensivo', 'Rebote ofensivo'], ['rebote_defensivo', 'Rebote defensivo']]],
        ['fisico', 'Físico', [['velocidad', 'Velocidad'], ['agilidad', 'Agilidad'], ['fuerza', 'Fuerza']]]
      ];
      const profileMeta = `
        <div class="sim-player-meta" aria-label="Altura, posición y peso">
          <span>${profile.alturaCm ? `${profile.alturaCm} cm` : '-'} · ${profile.posicion || '-'} · ${profile.pesoKg ? `${profile.pesoKg} kg` : '-'}</span>
        </div>
      `;
      const renderStatRows = (attributes, tone) => attributes.map(([attribute, value]) => `
        <div class="sim-stat-row">
          <span class="sim-stat-label">${getAttributeLabel(attribute)}</span>
          <span class="sim-stat-value">${value}</span>
          <div class="sim-stat-bar ${tone}"><span style="width:${value}%"></span></div>
        </div>
      `).join('');
      const renderAttributeGroups = () => attributeGroups.map(([groupKey, title, attributes]) => `
        <div class="type-card attribute-group attribute-group-${groupKey}">
          <div class="title">${title}</div>
          ${attributes.map(([attribute, label]) => `
            <div class="attribute-row">
              <div class="attribute-label"><span>${label}</span><strong>${stats[attribute]}</strong></div>
              <div class="attribute-bar" role="progressbar" aria-label="${label}" aria-valuemin="0" aria-valuemax="100" aria-valuenow="${stats[attribute]}"><span style="width:${stats[attribute]}%"></span></div>
            </div>
          `).join('')}
        </div>
      `).join('');
      return `
        ${includeSummary ? `<div class="sim-hover-summary">
          <div class="sim-tooltip-title"><strong>${name}</strong><span>Resumen</span></div>
          ${profileMeta}
          <div class="sim-stat-group">
            ${renderStatRows(bestAttributes, 'best')}
            ${renderStatRows(worstAttributes, 'worst')}
          </div>
        </div>` : ''}
        <div class="sim-tooltip">
          <div class="sim-detail-panel">
            <div class="sim-tooltip-title"><strong>${name}</strong><span>Todos los atributos</span></div>
            ${profileMeta}
            <div class="sim-profile-attributes">${renderAttributeGroups()}</div>
          </div>
        </div>
      `;
    }

    function getAvailablePlayerMeta(name) {
      const profile = obtenerPerfil(name);
      return `${profile.posicion || '-'} · ${profile.alturaCm ? `${profile.alturaCm} cm` : '-'}`;
    }

    function bindSimulationPlayerCards() {
      const root = document.getElementById('sim-content');
      document.querySelectorAll('.sim-player-card').forEach(card => {
        card.addEventListener('click', () => {
          const wasActive = card.classList.contains('active');
          document.querySelectorAll('.sim-player-card.active').forEach(activeCard => activeCard.classList.remove('active'));
          if (!wasActive) card.classList.add('active');
        });
      });
      root?.addEventListener('click', event => {
        if (!event.target.closest('.sim-player-card')) {
          document.querySelectorAll('.sim-player-card.active').forEach(activeCard => activeCard.classList.remove('active'));
        }
      });
    }

    const CANVAS_COURT = { width: 2400, height: 1792, hoop: { x: 1200, y: 349 }, left: 273, right: 2128, top: 152, bottom: 1788, radius: 48 };
    const CANVAS_KEYS = new Set();
    const CANVAS_STATES = { OFFENSE_LIVE: 'OFFENSE_LIVE', SHOT_METER: 'SHOT_METER', BALL_IN_PASS: 'BALL_IN_PASS', BALL_IN_SHOT: 'BALL_IN_SHOT', BALL_REBOUND: 'BALL_REBOUND', CELEBRATION: 'CELEBRATION', PAUSED: 'PAUSED' };

    function canvasShotZone(point) {
      const { x, y } = point;
      const hoopX = CANVAS_COURT.hoop.x; // 1200
      const hoopY = CANVAS_COURT.hoop.y; // 349

      // ==========================================================
      // 1. COMPROBACIÓN DE TRIPLE (Geometría real FIBA / 3x3)
      // ==========================================================
      const tripleCornerLeft = 546;
      const tripleCornerRight = 1854;
      const tripleCornerBreakY = 590;

      if (y <= tripleCornerBreakY && (x <= tripleCornerLeft || x >= tripleCornerRight)) {
        return 'triple';
      }

      const distToHoop = Math.hypot(x - hoopX, y - hoopY);
      const tripleRadius = 825;

      if (distToHoop >= tripleRadius) {
        return 'triple';
      }

      // 2. Delimitación estricta de la Pintura (Zona gris oscura)
      const inPaintWidth = (x >= 940 && x <= 1460);
      const inPaintHeight = (y >= 152 && y <= 990);

      if (inPaintWidth && inPaintHeight) {
        // La zona de bandeja es la parte superior de la pintura, justo bajo el aro
        if (y <= 540 && x >= 1020 && x <= 1380) {
          return 'bandeja_en_carrera';
        }
        // El resto de la pintura gris oscura es tiro cercano
        return 'tiro_cercano';
      }

      // 3. Resto de la cancha (excepto triple)
      return 'tiro_media_distancia';
    }

    function canvasClamp(player) {
      player.x = Math.max(CANVAS_COURT.left + player.r, Math.min(CANVAS_COURT.right - player.r, player.x));
      player.y = Math.max(CANVAS_COURT.top + player.r, Math.min(CANVAS_COURT.bottom - player.r, player.y));
    }

    function canvasProbability(player) {
      if (!player) return { type: 'tiro_media_distancia', chance: 0.45, contesters: [], primaryDefender: null };

      const type = canvasShotZone(player);
      const stats = getSimulationStats(player.name);
      const attr = stats[type] || stats.tiro_media_distancia || 60;
      const base = { tiro_cercano: .60, bandeja_en_carrera: .55, tiro_media_distancia: .45, triple: .38 }[type] || 0.45;
      const min = { tiro_cercano: .22, bandeja_en_carrera: .20, tiro_media_distancia: .14, triple: .10 }[type] || 0.12;
      const max = { tiro_cercano: .86, bandeja_en_carrera: .82, tiro_media_distancia: .72, triple: .62 }[type] || 0.65;

      //Evaluamos todos los defensores que están delante o al lado del tirador
      const contestInfo = evaluateMultiContest(simulationState.canvas, player, type);

      // Si hay un defensor punteando más fuerte que su marca asignada, usamos su defensa como referencia
      const assignedDefName = getDefenderForAttacker('A', player.name);
      const primaryDefName = contestInfo.primaryDefender?.name || assignedDefName;
      const defender = getSimulationStats(primaryDefName);
      const defense = (type === 'triple' || type === 'tiro_media_distancia') 
        ? (defender.defensa_exterior || 60) 
        : (defender.defensa_interior || 60);

      // Penalización suave de distancia pura al aro
      const hoopX = (CANVAS_COURT && CANVAS_COURT.hoop) ? CANVAS_COURT.hoop.x : 1200;
      const hoopY = (CANVAS_COURT && CANVAS_COURT.hoop) ? CANVAS_COURT.hoop.y : 349;
      const distance = Math.hypot(player.x - hoopX, player.y - hoopY);
      const distancePenalty = Math.max(0, (distance - 300) * 0.00015);

      const attributeAdjustment = (attr - defense) * 0.009;
      const finalChance = clamp(
        clamp(base + attributeAdjustment, min, max) - distancePenalty - contestInfo.totalPenalty,
        min,
        max
      );

      return {
        type,
        chance: finalChance,
        contesters: contestInfo.contesters,
        primaryDefender: contestInfo.primaryDefender
      };
    }

    function canvasPlayer(name, team, index) {
      const spread = Math.max(1, (simulationState.teams[team] || []).length - 1);
      const angle = index * (Math.PI * 2 / spread);
      const baseX = team === 'A' ? 1000 + (index % 2) * 270 : 1400 + (index % 2) * 270;
      const baseY = team === 'A' ? 760 + Math.sin(angle) * 260 : 760 + Math.sin(angle) * 260;
      const profile = obtenerPerfil(name);
      return { 
        name, 
        team, 
        x: baseX, 
        y: baseY + Math.floor(index / 2) * 170, 
        r: CANVAS_COURT.radius, 
        vx: 0, 
        vy: 0, 
        number: String(profile.dorsal || '#--').replace('#', ''), 
        pickUntil: 0, 
        rollUntil: 0, 
        rollTarget: null, 
        isSettingScreen: false,
        screenTargetDefender: null,
        screenHandler: null,
        screenPlanted: false,    // <-- NUEVO: Bandera fija para saber que ya plantó los pies
        screenAnchorX: 0,        // <-- NUEVO: Coordenada fija donde planta el bloqueo
        screenAnchorY: 0,        // <-- NUEVO
        screenStunUntil: 0,
        paintStayUntil: 0,     // <-- NUEVO: Temporizador de 3 segundos dentro de la zona
        // --- NUEVAS VARIABLES DE IA DEFENSIVA DINÁMICA ---
        reactionDelayUntil: 0,     // Lapso de retraso al cambio de ritmo del atacante
        lastAttackerVx: 0,         // Para detectar cambios bruscos de dirección
        lastAttackerVy: 0,
        defensiveStanceDist: 140,  // Distancia personalizada de flotación
        zoneTime: 0,               // <-- Segundos acumulados en zona de bandeja
        zoneCountStarted: false,   // <-- True cuando el jugador con balón ya ha plantado los pies
        isClearingDefZone: false,  // <-- True cuando el defensor sale a limpiar los 5s
        defClearTarget: null,
        phase: index * 1.7 
      };
    }

    function canvasResetCheckPositions(state, delayed = false, startingPlayer = null, reason = 'basket') {
      const user = simulationState.teams.A || [];
      const cpu = simulationState.teams.B || [];

      // 1. Validar y blindar que los emparejamientos sean siempre 1 a 1 estricto sin duplicados
      ensureValidMatchups();

      // // 2. Colocar primero a los atacantes del Equipo A en sus puestos reglamentarios de check (espaciados en arco abierto)
      const basePositions = user.length === 2
        ? [
            { x: 1200, y: 1250 }, // 0: Jugador con balón
            { x: 780,  y: 920  }  // 1: Alero abierto a 45 grados
          ]
        : user.length === 3
          ? [
            { x: 1200, y: 1250 }, // 0: Base con balón (fuera del arco)
            { x: 600,  y: 960  }, // 1: Alero izquierdo (abierto)
            { x: 1800, y: 960  }  // 2: Alero derecho (abierto)
          ]
          : user.length === 4
            ? [
            { x: 1200, y: 1250 }, // 0: Base con balón
            { x: 600,  y: 960  }, // 1: Alero izquierdo (abierto)
            { x: 1800, y: 960  },  // 2: Alero derecho (abierto)
            { x: 1200, y: 720  }  // 3: Pívot (poste alto / zona central liberada)
          ]
            : [
            { x: 1200, y: 1250 }, // 0: Base con balón (fuera de la línea de 3)
            { x: 600,  y: 960  }, // 1: Alero izquierdo (abierto)
            { x: 1800, y: 960  },  // 2: Alero derecho (abierto)
            { x: 920,  y: 740  }, // 3: Ala-pívot (codo izquierdo)
            { x: 1480, y: 740  }  // 4: Pívot (codo derecho)
          ];

      state.players.forEach(player => {
        player.vx = 0;
        player.vy = 0;
        player.pickUntil = 0;
        player.rollUntil = 0;
        player.rollTarget = null;
        player.isSettingScreen = false;
        player.screenTargetDefender = null;
        player.screenHandler = null;
        player.screenPlanted = false;
        player.screenAnchorX = 0;
        player.screenAnchorY = 0;
        player.paintStayUntil = 0;
        player.paintStayUntil = 0;
        player.zoneTime = 0;
        player.zoneCountStarted = false;
        player.isClearingDefZone = false;
        player.defClearTarget = null;

        if (player.team === 'A') {
          const index = user.indexOf(player.name);
          const pos = basePositions[Math.min(index, basePositions.length - 1)];
          player.x = pos.x;
          player.y = pos.y;
          // Guardamos las coordenadas de inicio del quinteto desde el primer fotograma
          player.originalPaintX = pos.x;
          player.originalPaintY = pos.y;
          canvasClamp(player);
        }
      });

      // 3. Colocar a cada defensor del Equipo B exactamente enfrente de su atacante asignado
      // Así respetan el switch que traen y no aparecen descolocados ni corriendo desde lejos
      state.players.forEach(player => {
        if (player.team === 'B') {
          const assignedAttackerName = getDefenderForAttacker('B', player.name);
          const attackerObj = state.players.find(p => p.team === 'A' && p.name === assignedAttackerName);
          
          if (attackerObj) {
            player.x = attackerObj.x;
            player.y = attackerObj.y - 220; // Exactamente a 220 px de distancia en posición defensiva
          } else {
            const index = cpu.indexOf(player.name);
            const pos = basePositions[Math.min(index, basePositions.length - 1)];
            player.x = pos.x;
            player.y = pos.y - 220;
          }
          canvasClamp(player);
        }
      });

      simulationState.activePlayer = startingPlayer || simulationState.activePlayer || user[0] || null;
      simulationState.possession = 'A';
      simulationState.userTurn = true;
      state.ball = null;
      state.mode = delayed ? CANVAS_STATES.CELEBRATION : CANVAS_STATES.OFFENSE_LIVE;
      // Si la razón es rebote ofensivo, 14s; en saque/canasta normal, 24s
      simulationState.shotClock = simulationState.shotClockLimit || 24;

      if (delayed) {
        const activeName = cleanPlayerName(simulationState.activePlayer || user[0]);

        // 1. Si venimos de meter canasta, mostrar el banner de la canasta (anotador, puntos y asistencia)
        if (reason === 'basket') {
          state.celebrationText = formatDisplayNames(simulationState.currentEvent || `¡CANASTA! Anota ${activeName}.`);
        } 
        // 2. Si venimos de rebote, robo o acción defensiva, mostrar el motivo limpio
        else if (typeof reason === 'string' && reason !== 'rebound') {
          state.celebrationText = formatDisplayNames(reason);
        } 
        // 3. Fallback para rebotes defensivos
        else if (reason === 'rebound') {
          state.celebrationText = `${activeName} captura el rebote defensivo.`;
        } 
        // 4. Fallback general
        else {
          state.celebrationText = formatDisplayNames(simulationState.currentEvent || 'Preparados...');
        }
          
        state.countdownUntil = performance.now() + 4000;
        
        setTimeout(() => {
          if (simulationState.canvas !== state || simulationState.matchOver) return;
          state.mode = CANVAS_STATES.OFFENSE_LIVE;
          
          if (reason === 'basket') {
            canvasMessage(`¡Balón en juego! Saca ${simulationState.activePlayer}.`);
          } else {
            canvasMessage(`¡Balón en juego! Ataca ${simulationState.activePlayer}.`);
          }
        }, 4000);
      }
    }

    function formatDisplayNames(text) {
      return String(text ?? '').replace(/\b(Eric|Aleix|Diaz|Jamo|Llongueras|Raset)_(Record_Breaker|MOTM|IF|Flashback)\b/g, '$1');
    }

    function canvasMessage(text, type = 'info', rawEventText = null) {
      const cleanText = formatDisplayNames(text);
      const cleanRaw = rawEventText ? formatDisplayNames(rawEventText) : null;
      simulationState.currentEvent = cleanRaw || cleanText.replace(/<[^>]*>?/gm, '');
      if (simulationState.messageQueue.length >= SIMULATION_FEED_LIMIT) {
        simulationState.messageQueue.shift();
      }
      simulationState.messageQueue.push({ text: cleanText, type });
    }

    function switchToDefensePbp() {
      if (simulationState.canvas) destroyCanvasSimulation();
      simulationState.pbpActionsCount = 0;
      simulationState.pbpActionsLimit = 8;
      renderSimulationScreen();
      triggerCpuTurn();
    }

    function switchToOffenseAfterDefense(reboundPlayer, feedMsg = null, cleanBannerText = null, resetReason = 'rebound') {
      if (simulationState.canvas) destroyCanvasSimulation();

      const teamA = simulationState.teams.A || [];
      const validPlayer = teamA.includes(reboundPlayer) ? reboundPlayer : teamA[0];
      const displayValid = cleanPlayerName(validPlayer);

      simulationState.possession = 'A';
      simulationState.activePlayer = validPlayer;
      simulationState.userTurn = true;
      simulationState.pendingCanvasCountdown = true;

      ensureValidMatchups();

      const rawBanner = cleanBannerText || (resetReason === 'out_of_bounds' ? `${displayValid} saca de banda.` : `${displayValid} captura el rebote defensivo.`);
      const bannerClean = formatDisplayNames(rawBanner);

      simulationState.canvasResetReason = bannerClean;
      simulationState.currentEvent = bannerClean;

      simulationState.shotClock = 24;
      simulationState.shotClockLimit = 24;
      simulationState.pbpActionsCount = 0;
      simulationState.pbpActionsLimit = 8;

      const feedText = formatDisplayNames(feedMsg || bannerClean);
      if (simulationState.messageQueue.length >= SIMULATION_FEED_LIMIT) {
        simulationState.messageQueue.shift();
      }
      simulationState.messageQueue.push({ text: feedText, type: 'info' });

      renderSimulationScreen();
    }

    function canvasDistanceToSegment(point, start, end) {
      const dx = end.x - start.x;
      const dy = end.y - start.y;
      const lengthSquared = dx * dx + dy * dy || 1;
      const t = clamp(((point.x - start.x) * dx + (point.y - start.y) * dy) / lengthSquared, 0, 1);
      return Math.hypot(point.x - (start.x + t * dx), point.y - (start.y + t * dy));
    }

    function canvasPass() {
      const state = simulationState.canvas;
      if (!state || state.mode !== CANVAS_STATES.OFFENSE_LIVE || simulationState.possession !== 'A') return;
      const from = state.players.find(player => player.name === simulationState.activePlayer);
      if (!from) return;
      const candidates = state.players.filter(player => player.team === 'A' && player !== from);
      if (!candidates.length) return;
      const moving = Math.hypot(from.vx, from.vy) > .1;
      const target = moving
        ? (candidates.filter(candidate => {
          const dx = candidate.x - from.x;
          const dy = candidate.y - from.y;
          return dx * from.vx + dy * from.vy > 0 && Math.hypot(dx, dy) <= 800;
        }).sort((a, b) => Math.hypot(a.x - from.x, a.y - from.y) - Math.hypot(b.x - from.x, b.y - from.y))[0] || candidates[0])
        : candidates[Math.floor(Math.random() * candidates.length)];
      const intercepted = state.players.find(player => player.team === 'B' && canvasDistanceToSegment(player, from, target) < player.r);
      if (intercepted && Math.random() < computePassTurnoverProbability(from.name, intercepted.name)) {
        updateBoxScore('A', from.name, 'tov');
        updateBoxScore('B', intercepted.name, 'stl');
        simulationState.possession = 'B';
        simulationState.activePlayer = intercepted.name;
        simulationState.userTurn = false;

        const passTurnoverProb = computePassTurnoverProbability(from.name, intercepted.name);
        const passMsg = buildOutcomeText({
          successChance: (1 - passTurnoverProb) * 100,
          failChance: passTurnoverProb * 100,
          actionText: `${from.name} intenta el pase hacia ${target.name}.`,
          outcomeText: `${intercepted.name} intercepta el balón y recupera.`
        });

        canvasMessage(passMsg, 'warning', `${intercepted.name} corta el pase de ${from.name}.`);
        state.mode = CANVAS_STATES.OFFENSE_LIVE;
        switchToDefensePbp();
        return;
      }
      state.ball = { x: from.x, y: from.y, target, from, started: performance.now() };
      state.mode = CANVAS_STATES.BALL_IN_PASS;
      simulationState.lastPass = { team: 'A', player: from.name };
      canvasMessage(`${from.name} pasa a ${target.name}.`);
    }

    function computeShotMeterParams(shooter, shotInfo) {
      const chance = shotInfo.chance;
      const stats = getSimulationStats(shooter.name);
      const rawAttr = stats[shotInfo.type] || 60;
      const numContesters = shotInfo.contesters?.length || 0;

      // 1. Normalizamos probabilidad (0.12 a 0.78) y atributo puro (50 a 95)
      const normChance = clamp((chance - 0.12) / 0.66, 0, 1);
      const normAttr = clamp((rawAttr - 52) / 43, 0, 1);

      // Combinamos el % real de la jugada (70%) con la calidad pura del tirador en esa zona (30%)
      const combined = (normChance * 0.70) + (normAttr * 0.30);

      // 2. Curva exponencial: castiga mucho los tiros malos/medios y solo abre ventana en tiros muy claros
      let ease = Math.pow(combined, 1.85);

      // Penalización adicional directa en la barra si tienes defensores punteando en la cara
      if (numContesters === 1) ease *= 0.70;
      else if (numContesters >= 2) ease *= 0.30;

      ease = clamp(ease, 0, 1);

      // 3. Velocidad de subida:
      // Mal tiro / punteado -> 310ms | Tiro medio -> ~430ms | Tiro liberado de especialista -> 620ms
      const chargeDurationMs = Math.round(310 + (ease * 310));

      // 4. Margen de verde en la cima:
      // Mal tiro / punteado -> 0.032 | Tiro medio -> ~0.100 | Tiro liberado de especialista -> 0.175
      const greenWindow = Number((0.032 + (ease * 0.143)).toFixed(4));
      const greenThreshold = 1 - greenWindow;

      return { chargeDurationMs, greenWindow, greenThreshold };
    }

    function startCanvasShotMeter() {
      const state = simulationState.canvas;
      if (!state || state.mode !== CANVAS_STATES.OFFENSE_LIVE || simulationState.possession !== 'A') return;
      const shooter = state.players.find(player => player.name === simulationState.activePlayer);
      if (!shooter) return;

      // Calculamos velocidad y ventana verde sin teletransportar a los defensores
      const shotInfo = canvasProbability(shooter);
      const { chargeDurationMs, greenWindow, greenThreshold } = computeShotMeterParams(shooter, shotInfo);

      shooter.vx = 0;
      shooter.vy = 0;

      state.shotMeter = {
        shooter,
        anchorX: shooter.x,
        anchorY: shooter.y,
        shotInfo,
        startedAt: performance.now(),
        chargeDurationMs,
        greenThreshold,
        greenWindow,
        value: 0,
        direction: 1,
        released: false,
        isGreen: false,
        releaseLabel: ''
      };
      state.mode = CANVAS_STATES.SHOT_METER;
    }

    function releaseCanvasShotMeter(forcedLate = false) {
      const state = simulationState.canvas;
      if (!state || state.mode !== CANVAS_STATES.SHOT_METER || !state.shotMeter) return;

      const meter = state.shotMeter;
      const shooter = meter.shooter;

      // Recalcular punteo final por si algún defensor más llegó durante el armado del tiro
      const liveShotInfo = canvasProbability(shooter);
      const finalChance = liveShotInfo.chance;
      const { greenThreshold: finalGreenThreshold } = computeShotMeterParams(shooter, liveShotInfo);

      const val = meter.value;
      const isGreen = !forcedLate && val >= finalGreenThreshold;

      let timingTag = '';
      let timingColor = '#ff4d4d'; // Rojo por defecto

      if (isGreen) {
        timingTag = '¡EXCELENTE!';
        timingColor = '#2eff7b'; // Verde brillante
      } else if (forcedLate || meter.direction === -1) {
        if (val > 0.75) {
          timingTag = 'Tarde';
          timingColor = '#ffb443'; // Naranja (casi)
        } else {
          timingTag = 'Muy tarde';
          timingColor = '#ff4d4d'; // Rojo
        }
      } else {
        if (val > 0.72) {
          timingTag = 'Pronto';
          timingColor = '#ffb443'; // Naranja (casi)
        } else {
          timingTag = 'Muy pronto';
          timingColor = '#ff4d4d'; // Rojo
        }
      }

      const timingHtml = `<strong style="color:${timingColor}">${timingTag}</strong>`;
      const shotType = liveShotInfo.type;
      const contesterNames = (liveShotInfo.contesters || []).map(c => cleanPlayerName(c.defender.name));
      const primaryContesterObj = liveShotInfo.primaryDefender || state.players.find(p => p.name === getDefenderForAttacker('A', shooter.name));

      // Guardamos una copia visual del resultado de la barra durante el vuelo del balón
      state.lastMeterFeedback = {
        x: shooter.x,
        y: shooter.y,
        value: val,
        greenThreshold: finalGreenThreshold,
        isGreen,
        timingTag,
        timingColor,
        until: performance.now() + 950
      };
      state.shotMeter = null;

      state.ball = {
        x: shooter.x,
        y: shooter.y,
        shooter,
        shotType,
        shotChance: isGreen ? 1.0 : 0.0,
        naturalChance: finalChance,
        isMeterShot: true,
        isGreenRelease: isGreen,
        timingTag,
        timingColor,
        timingHtml,
        contesterNames,
        primaryDefenderName: primaryContesterObj ? primaryContesterObj.name : getDefenderForAttacker('A', shooter.name),
        started: performance.now()
      };

      state.mode = CANVAS_STATES.BALL_IN_SHOT;
      state.shotResolved = false;
      registerAttempt('A', shooter.name, shotType);

      const contestTag = contesterNames.length >= 2
        ? ` (punteado por ${contesterNames.slice(0, 2).join(' y ')})`
        : '';
      canvasMessage(`${cleanPlayerName(shooter.name)} prepara ${getShotPhrase(shotType)}${contestTag}.`);
    }

    function canvasShoot() {
      if (simulationState.settings?.shotMode === 'meter') {
        startCanvasShotMeter();
        return;
      }
      const state = simulationState.canvas;
      if (!state || state.mode !== CANVAS_STATES.OFFENSE_LIVE || simulationState.possession !== 'A') return;
      const shooter = state.players.find(player => player.name === simulationState.activePlayer);
      if (!shooter) return;

      const preContest = evaluateMultiContest(state, shooter);
      preContest.contesters.forEach((c, idx) => {
        const closeoutStep = idx === 0 ? 30 : 24;
        if (c.dist > 78) {
          const ux = (shooter.x - c.defender.x) / (c.dist || 1);
          const uy = (shooter.y - c.defender.y) / (c.dist || 1);
          c.defender.x += ux * Math.min(closeoutStep, c.dist - 74);
          c.defender.y += uy * Math.min(closeoutStep, c.dist - 74);
          canvasClamp(c.defender);
        }
      });

      const shotInfo = canvasProbability(shooter);
      const shotType = shotInfo.type;
      const contesterNames = (shotInfo.contesters || []).map(c => cleanPlayerName(c.defender.name));
      const primaryContesterObj = shotInfo.primaryDefender || state.players.find(p => p.name === getDefenderForAttacker('A', shooter.name));

      state.ball = {
        x: shooter.x,
        y: shooter.y,
        shooter,
        shotType,
        shotChance: shotInfo.chance,
        contesterNames,
        primaryDefenderName: primaryContesterObj ? primaryContesterObj.name : getDefenderForAttacker('A', shooter.name),
        started: performance.now()
      };
      state.mode = CANVAS_STATES.BALL_IN_SHOT;
      state.shotResolved = false;
      registerAttempt('A', shooter.name, shotType);

      const contestTag = contesterNames.length >= 2
        ? ` (punteado por ${contesterNames.slice(0, 2).join(' y ')})`
        : '';
      canvasMessage(`${cleanPlayerName(shooter.name)} prepara ${getShotPhrase(shotType)}${contestTag}.`);
    }
    
    function canvasPickAndRoll() {
      const state = simulationState.canvas;
      if (!state || state.mode !== CANVAS_STATES.OFFENSE_LIVE || simulationState.possession !== 'A') return;
      
      const handler = state.players.find(player => player.name === simulationState.activePlayer);
      if (!handler) return;

      // 1. Elegir al compañero de A más cercano al portador
      const blocker = state.players
        .filter(player => player.team === 'A' && player !== handler)
        .sort((a, b) => Math.hypot(a.x - handler.x, a.y - handler.y) - Math.hypot(b.x - handler.x, b.y - handler.y))[0];
      if (!blocker) return;

      // Si ya está físicamente en contacto en este mismo instante, no reiniciar
      if (blocker.screenPlanted) return;

      // 2. Liberar al pívot de cualquier estado de 3 segundos para que corra a toda velocidad al bloqueo
      blocker.paintClearTarget = null;
      blocker.isClearingPaint = false;
      blocker.isWaitingOutside = false;
      blocker.zoneTime = 0;

      // 3. Localizar al defensor actual del balón
      const currentDefenderName = simulationState.matchups?.A?.[handler.name] || getDefenderForAttacker('A', handler.name);
      let defender = state.players.find(player => player.team === 'B' && player.name === currentDefenderName);
      
      const closestDefenderToHandler = state.players
        .filter(player => player.team === 'B')
        .sort((a, b) => Math.hypot(a.x - handler.x, a.y - handler.y) - Math.hypot(b.x - handler.x, b.y - handler.y))[0];

      if (closestDefenderToHandler && (!defender || Math.hypot(closestDefenderToHandler.x - handler.x, closestDefenderToHandler.y - handler.y) < 200)) {
        defender = closestDefenderToHandler;
      }

      if (!defender) return;

      // 4. Configurar las propiedades del bloqueo
      blocker.isSettingScreen = true;
      blocker.screenPlanted = false;
      blocker.screenTargetDefender = defender;
      blocker.screenHandler = handler;
      blocker.pickUntil = 0;
      blocker.rollUntil = 0;
      blocker.rollTarget = null;

      canvasMessage(`${blocker.name} sube a poner el bloqueo...`);
    }

    function openControlsModal() {
      if (document.getElementById('ut-controls-modal')) return;

      const isMeter = simulationState.settings?.shotMode === 'meter';
      const modal = document.createElement('div');
      modal.id = 'ut-controls-modal';
      modal.className = 'ut-controls-backdrop';
      modal.innerHTML = `
        <div class="ut-controls-modal" role="dialog" aria-modal="true" aria-label="Controles del partido">
          <div class="ut-controls-header">
            <div>
              <h3>Controles en pista</h3>
              <p>Modo de tiro activo: <strong style="color:#d9ff8d">${isMeter ? 'Barra de tiro (Timing)' : 'Clásico (Porcentaje)'}</strong></p>
            </div>
            <button type="button" class="ut-close" id="ut-controls-close" aria-label="Cerrar">×</button>
          </div>

          <div class="ut-controls-grid">
            <!-- MOVIMIENTO -->
            <div class="ut-control-card">
              <div class="ut-control-card-title">Movimiento</div>
              <div class="ut-controls-move-wrap">
                <div class="ut-kbd-wasd">
                  <span class="empty"></span><kbd class="ut-kbd">W</kbd><span class="empty"></span>
                  <kbd class="ut-kbd">A</kbd><kbd class="ut-kbd">S</kbd><kbd class="ut-kbd">D</kbd>
                </div>
                <span style="color:#6c8a86; font-weight:800; font-size:12px;">O</span>
                <div class="ut-kbd-wasd">
                  <span class="empty"></span><kbd class="ut-kbd">↑</kbd><span class="empty"></span>
                  <kbd class="ut-kbd">←</kbd><kbd class="ut-kbd">↓</kbd><kbd class="ut-kbd">→</kbd>
                </div>
              </div>
              <div class="ut-control-desc" style="text-align:center;">
                <span>Desplaza al jugador con balón o pelea el rebote tras el tiro.</span>
              </div>
            </div>

            <!-- ACCIONES EN ATAQUE -->
            <div class="ut-control-card">
              <div class="ut-control-card-title">Acciones ofensivas</div>
              <div class="ut-control-row">
                <div class="ut-control-desc">
                  <strong>Lanzar a canasta</strong>
                  <span>${isMeter ? 'Mantén pulsado y suelta en la zona verde.' : 'Pulsa para tirar según tu posición y defensa.'}</span>
                </div>
                <kbd class="ut-kbd">F</kbd>
              </div>
              <div class="ut-control-row">
                <div class="ut-control-desc">
                  <strong>Pasar el balón</strong>
                  <span>Apunta con el movimiento hacia tu compañero.</span>
                </div>
                <kbd class="ut-kbd">ESPACIO</kbd>
              </div>
              <div class="ut-control-row">
                <div class="ut-control-desc">
                  <strong>Pedir bloqueo (Pick & Roll)</strong>
                  <span>El compañero más cercano sube a bloquear y corta al aro.</span>
                </div>
                <kbd class="ut-kbd">R</kbd>
              </div>
            </div>

            <!-- SISTEMA -->
            <div class="ut-control-card full">
              <div class="ut-control-card-title">Partido y menú</div>
              <div class="ut-control-row">
                <div class="ut-control-desc">
                  <strong>Pausar / Reanudar partido</strong>
                  <span>Detiene el reloj, muestra el Box Score en vivo y permite salir al menú.</span>
                </div>
                <kbd class="ut-kbd">Q</kbd>
              </div>
            </div>
          </div>

          <div class="ut-controls-tips">
            <div class="ut-control-tip">
              <strong>⏱ 24s / 14s</strong>
              Reloj de posesión (14s tras rebote ofensivo).
            </div>
            <div class="ut-control-tip">
              <strong>3 segundos</strong>
              No te quedes plantado en la pintura con balón.
            </div>
            <div class="ut-control-tip">
              <strong>2 contra 1</strong>
              Si dominas en la zona, la CPU doblará y dejará a uno libre.
            </div>
          </div>
        </div>
      `;

      const close = () => {
        document.removeEventListener('keydown', onEsc);
        modal.remove();
      };
      const onEsc = event => {
        if (event.key === 'Escape') close();
      };

      modal.addEventListener('click', event => {
        if (event.target === modal || event.target.closest('#ut-controls-close')) close();
      });
      document.addEventListener('keydown', onEsc);
      document.body.appendChild(modal);
    }

    function canvasPauseMarkup() {
      const buildRows = team => (simulationState.teams[team] || []).map(player => {
        const stats = getBoxScoreEntry(team, player) || {};
        const reb = stats.reb || (stats.oreb || 0) + (stats.dreb || 0);
        const fgp = stats.fga ? ((stats.fgm / stats.fga) * 100).toFixed(1) : '0.0';
        const tpp = stats.tpa ? ((stats.tpm / stats.tpa) * 100).toFixed(1) : '0.0';
        const rating = (stats.pts || 0) + reb + (stats.ast || 0) + (stats.stl || 0) + (stats.blk || 0) - (stats.tov || 0);
        return `<tr><td>${escapeHtml(cleanPlayerName(player))}</td><td>${stats.pts || 0}</td><td>${reb}</td><td>${stats.ast || 0}</td><td>${stats.stl || 0}</td><td>${stats.blk || 0}</td><td>${stats.tov || 0}</td><td>${stats.fgm || 0}/${stats.fga || 0} (${fgp}%)</td><td>${stats.tpm || 0}/${stats.tpa || 0} (${tpp}%)</td><td>${rating}</td></tr>`;
      }).join('');
      const table = team => `<h4>Equipo ${team} · ${simulationState.score[team]} puntos</h4><table class="sim-canvas-box"><thead><tr><th>Jugador</th><th>PTS</th><th>REB</th><th>AST</th><th>ROB</th><th>TAP</th><th>PER</th><th>TC</th><th>3P</th><th>VAL</th></tr></thead><tbody>${buildRows(team)}</tbody></table>`;
      return `<div class="sim-canvas-pause" id="sim-canvas-pause"><div class="sim-canvas-pause-card"><h3>Partido pausado · ${simulationState.score.A} - ${simulationState.score.B}</h3><div class="sim-canvas-pause-actions"><button type="button" class="sim-action-button primary" id="sim-canvas-resume">Reanudar partido</button><button type="button" class="sim-action-button" id="sim-canvas-controls">Controles</button><button type="button" class="sim-action-button" id="sim-canvas-exit">Salir al menú</button></div>${table('A')}${table('B')}</div></div>`;
    }

    function canvasTogglePause() {
      const state = simulationState.canvas;
      if (!state) return;

      // Si el modal de controles estaba abierto y pulsas Q, lo cerramos limpio
      const controlsModal = document.getElementById('ut-controls-modal');
      if (controlsModal) controlsModal.remove();

      CANVAS_KEYS.clear();
      state.mode = state.mode === CANVAS_STATES.PAUSED ? CANVAS_STATES.OFFENSE_LIVE : CANVAS_STATES.PAUSED;
      const pause = document.getElementById('sim-canvas-pause');
      if (state.mode === CANVAS_STATES.PAUSED && !pause) {
        document.querySelector('.sim-canvas-wrap')?.insertAdjacentHTML('beforeend', canvasPauseMarkup());
        document.getElementById('sim-canvas-resume')?.addEventListener('click', canvasTogglePause);
        document.getElementById('sim-canvas-controls')?.addEventListener('click', openControlsModal);
        document.getElementById('sim-canvas-exit')?.addEventListener('click', () => {
          handleAbandonMatch();
        });
      } else if (pause) {
        pause.remove();
      }
    }

    async function handleAbandonMatch() {
      const confirmText = '¿Seguro que quieres salir del partido? Se contará como DERROTA y NO recibirás monedas.';
      if (!window.confirm(confirmText)) return;

      if (simulationState.canvas) destroyCanvasSimulation();
      clearSimulationMessageTimer();
      if (simulationState.pendingCpuTimeout) {
        clearTimeout(simulationState.pendingCpuTimeout);
        simulationState.pendingCpuTimeout = null;
      }
      if (simulationState.pendingFinishTimeout) {
        clearTimeout(simulationState.pendingFinishTimeout);
        simulationState.pendingFinishTimeout = null;
      }
      if (simulationState.pendingFollowupTimeout) {
        clearTimeout(simulationState.pendingFollowupTimeout);
        simulationState.pendingFollowupTimeout = null;
      }

      simulationState.matchOver = true;
      simulationState.winner = 'B';
      const abandonCoins = 0;

      if (supabaseClient && clubState.session) {
        try {
          const { error } = await supabaseClient.rpc('record_match_result', {
            did_win: false,
            reward_coins: abandonCoins
          });
          if (error) console.error('Error al registrar abandono:', error.message);
          await loadClubData();
        } catch (err) {
          console.error(err);
        }
      } else if (clubState.profile) {
        clubState.profile.losses = Number(clubState.profile.losses || 0) + 1;
        saveLocalClub();
      }
      if (simulationState.inTournamentMatch && simulationState.activeTournamentId && supabaseClient && clubState.session) {
        try {
          await supabaseClient.rpc('complete_tournament_round', {
            p_tournament_id: simulationState.activeTournamentId,
            p_round: getTournamentProgress(simulationState.activeTournamentId).current_round || 1,
            p_won: false,
            p_bonus_coins: 0
          });
        } catch (e) {
          console.warn('Abandono torneo:', e);
        }
        simulationState.inTournamentMatch = false;
        if (simulationState.savedQuickSettings) {
          simulationState.settings = { ...simulationState.savedQuickSettings };
          simulationState.savedQuickSettings = null;
        }
        await loadClubData();
      }

      resetSimulationStateForNewMatch();
      simulationState.phase = 'lobby';
      simulationState.clubView = 'play';
      renderSimulationScreen();
    }

    function destroyCanvasSimulation() {
      const state = simulationState.canvas;
      if (!state) return;
      cancelAnimationFrame(state.frame);
      document.removeEventListener('keydown', state.onKeyDown);
      document.removeEventListener('keyup', state.onKeyUp);
      CANVAS_KEYS.clear();
      simulationState.canvas = null;
    }

    function renderCanvasDefensePbp(root) {
      const teamB = simulationState.teams.B || [];
      
      // Filas con estadísticas de los rivales
      const rows = teamB.map(player => {
        const stats = getBoxScoreEntry('B', player) || {};
        return `<div class="sim-feed-item"><strong>${escapeHtml(cleanPlayerName(player))}</strong> · ${stats.pts || 0} pts · ${stats.reb || 0} reb · ${stats.ast || 0} ast · ${stats.stl || 0} rob · ${stats.blk || 0} tap</div>`;
      }).join('');

      // Filas con las marcas / emparejamientos
      const matchupsHtml = teamB.map(attackerCpu => {
        const defenderUser = getDefenderForAttacker('B', attackerCpu);
        const isCarrier = attackerCpu === simulationState.activePlayer;
        return `
          <div class="sim-feed-item" style="display:flex; justify-content:space-between; align-items:center; padding:6px 10px; font-size:12px; ${isCarrier ? 'border-left-color:#ffb454; background:#1b2f31;' : ''}">
            <span><strong>${escapeHtml(cleanPlayerName(defenderUser))}</strong> defiende a <strong>${escapeHtml(cleanPlayerName(attackerCpu))}</strong></span>
            ${isCarrier ? '<span class="sim-pill" style="font-size:10px; padding:2px 6px; background:#ffb454; color:#102021; font-weight:800;">Con Balón</span>' : ''}
          </div>
        `;
      }).join('');

      root.innerHTML = `
        <div class="sim-shell">
          <div class="sim-game">
            <div class="sim-scorebar">
              <div class="sim-scoreline">
                <span class="sim-pill">Equipo A</span>
                <span class="sim-score">${simulationState.score.A}<small> - </small>${simulationState.score.B}</span>
                <span class="sim-pill">Equipo B</span>
              </div>
              <div class="sim-status">
                <span class="sim-pill">Defensa · posesión CPU</span>
                <button type="button" class="sim-action-button ${(simulationState.pbpSpeed || 1) === 4 ? 'primary' : ((simulationState.pbpSpeed || 1) === 2 ? 'speed-x2' : '')}" id="sim-pbp-speed" title="Cambiar velocidad del Play-by-Play">x${simulationState.pbpSpeed || 1}</button>
                <button type="button" class="sim-action-button" id="sim-exit-defense">Salir del partido</button>
              </div>
            </div>
            <div class="sim-live-grid">
              <div class="sim-feed">
                <strong>Play-by-play</strong>
                ${simulationState.messageQueue.map(item => `<div class="sim-feed-item ${item.type === 'warning' ? 'warning' : ''}">${item.text}</div>`).join('') || '<div class="sim-feed-item">La CPU prepara su ataque...</div>'}
              </div>
              <div class="sim-right-panel">
                <div class="sim-decision-panel">
                  <h4>Marcajes en pista</h4>
                  <div style="display:grid; gap:6px; margin-bottom:14px;">
                    ${matchupsHtml}
                  </div>
                  <h4>Estadísticas rivales</h4>
                  <div style="display:grid; gap:6px;">
                    ${rows}
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>
      `;

      root.querySelector('#sim-exit-defense')?.addEventListener('click', () => {
        handleAbandonMatch();
      });
      root.querySelector('#sim-pbp-speed')?.addEventListener('click', event => {
        const speeds = [1, 2, 4];
        const current = simulationState.pbpSpeed || 1;
        const next = speeds[(speeds.indexOf(current) + 1) % speeds.length];
        simulationState.pbpSpeed = next;
        const btn = event.currentTarget;
        btn.textContent = `x${next}`;
        btn.classList.toggle('speed-x2', next === 2);
        btn.classList.toggle('primary', next === 4);
      });
    }
    
    function isInsidePaint(point) {
      const z = canvasShotZone(point);
      return z === 'tiro_cercano' || z === 'bandeja_en_carrera';
    }

    function renderCanvasSimulationScreen(root) {
      let state = simulationState.canvas;
      if (state && root.querySelector('.sim-canvas')) return;
      if (state) destroyCanvasSimulation();
      root.innerHTML = `
        <div class="sim-shell">
          <div class="sim-game">
            <div class="sim-canvas-wrap">
              <canvas class="sim-canvas" width="2400" height="1792" tabindex="0"></canvas>
              <div class="sim-canvas-hud">
                <div class="sim-canvas-score">A ${simulationState.score.A} - ${simulationState.score.B} B</div>
                <div class="sim-canvas-shotclock" id="sim-canvas-shotclock" style="display:flex; align-items:center; gap:6px; font-size:clamp(16px, 2.2vw, 26px); font-weight:800; color:#d9ff8d; border-left:1px solid #315c59; padding-left:10px;">
                  ⏱ <span id="sim-shotclock-val">24</span>
                </div>
                <div id="sim-canvas-zoneclock" style="display:none; align-items:center; gap:4px; font-size:12px; font-weight:800; color:#ffb454; background:#14282acc; border:1px solid #ffb454; border-radius:6px; padding:3px 8px; margin-left:4px;">
                  Zona <span id="sim-zoneclock-val">3.0</span>s
                </div>
              </div>
              <div class="sim-canvas-pause-hint"><kbd>Q</kbd> Pausa </div>
              <div class="sim-canvas-feedback" id="sim-canvas-feedback"></div>
            </div>
          </div>
        </div>
      `;      
      const canvas = root.querySelector('.sim-canvas');
      const context = canvas.getContext('2d');
      const image = new Image();
      image.src = `images/pizarra_media_pista_${simulationState.settings.format}.jpg`;
      state = simulationState.canvas = {
        canvas, context, image, mode: CANVAS_STATES.OFFENSE_LIVE, players: [], ball: null, frame: 0, lastTime: performance.now(), shotResolved: false, onKeyDown: null, onKeyUp: null
      };
      simulationState.teams.A.forEach((name, index) => state.players.push(canvasPlayer(name, 'A', index)));
      simulationState.teams.B.forEach((name, index) => state.players.push(canvasPlayer(name, 'B', index)));

      // --- CAMBIO AQUÍ: Comprobar si venimos de defensa o inicio de saque ---
      const shouldDelay = simulationState.pendingCanvasCountdown;
      const resetReason = simulationState.canvasResetReason || 'basket';
      simulationState.pendingCanvasCountdown = false;
      simulationState.canvasResetReason = null;
      canvasResetCheckPositions(state, shouldDelay, simulationState.activePlayer, resetReason);
      // ----------------------------------------------------------------------

      state.onKeyDown = event => {
        const key = event.key.toLowerCase();
        if (['w','a','s','d','arrowup','arrowdown','arrowleft','arrowright',' ','f','r','q'].includes(key)) event.preventDefault();
        CANVAS_KEYS.add(key);
        if (event.repeat) return;
        if (key === ' ') canvasPass();
        else if (key === 'f') canvasShoot();
        else if (key === 'r') canvasPickAndRoll();
        else if (key === 'q') canvasTogglePause();
      };
      state.onKeyUp = event => {
        const key = event.key.toLowerCase();
        CANVAS_KEYS.delete(key);
        if (key === 'f' && state.mode === CANVAS_STATES.SHOT_METER) {
          releaseCanvasShotMeter(false);
        }
      };
      document.addEventListener('keydown', state.onKeyDown);
      document.addEventListener('keyup', state.onKeyUp);
      canvas.focus();
      state.loop = time => {
        const dt = Math.min(34, time - state.lastTime) / 16.67;
        state.lastTime = time;
        canvasUpdate(state, dt, time);
        if (simulationState.canvas !== state) return;
        canvasDraw(state, time);
        if (simulationState.canvas !== state) return;
        state.frame = requestAnimationFrame(state.loop);
      };
      state.frame = requestAnimationFrame(state.loop);
    }

    function canvasUpdate(state, dt, time) {
      if (state.mode === CANVAS_STATES.PAUSED || simulationState.matchOver) return;
      if (state.mode === CANVAS_STATES.CELEBRATION) return;
      const active = state.players.find(player => player.name === simulationState.activePlayer);
      // --- ACTUALIZACIÓN DE LA BARRA DE TIRO (MODO TIMING 2K) ---
      if (state.mode === CANVAS_STATES.SHOT_METER && state.shotMeter) {
        const meter = state.shotMeter;
        meter.shooter.x = meter.anchorX;
        meter.shooter.y = meter.anchorY;

        const elapsed = time - meter.startedAt;
        const rawProgress = elapsed / meter.chargeDurationMs;

        // Sube de 0 a 1; si te pasas del tope, cae un 75% más rápido penalizando mantener pulsado de más
        if (rawProgress <= 1) {
          meter.value = clamp(rawProgress, 0, 1);
          meter.direction = 1;
        } else {
          const returnProgress = (rawProgress - 1) * 1.55;
          meter.value = clamp(1 - returnProgress, 0, 1);
          meter.direction = -1;
        }

        // Actualizar umbral verde en vivo por si un defensor llega a puntear mientras cargas
        const liveProb = canvasProbability(meter.shooter);
        const liveParams = computeShotMeterParams(meter.shooter, liveProb);
        meter.greenWindow = liveParams.greenWindow;
        meter.greenThreshold = liveParams.greenThreshold;

        state.ball = { x: meter.shooter.x + 42, y: meter.shooter.y - 36 };

        simulationState.shotClock = Math.max(0, simulationState.shotClock - (dt / 60));
        if ((meter.direction === -1 && meter.value <= 0.08) || simulationState.shotClock <= 0) {
          releaseCanvasShotMeter(true);
        }
      }
      // =========================================================================
      // 1. CONTROL DEL JUGADOR ACTIVO (EN ATAQUE VIVO, VUELO DE TIRO Y REBOTE)
      // =========================================================================
      const canControlActive = active && simulationState.possession === 'A' && (
        state.mode === CANVAS_STATES.OFFENSE_LIVE ||
        state.mode === CANVAS_STATES.BALL_REBOUND ||
        // Tras tirar, espera 350ms de mecánica de tiro y permite moverse para ir al rebote
        (state.mode === CANVAS_STATES.BALL_IN_SHOT && state.ball && (time - state.ball.started > 350))
      );

      if (canControlActive) {
        if (state.mode === CANVAS_STATES.OFFENSE_LIVE) {
          // Descuento del reloj de posesión solo mientras la jugada está viva
          simulationState.shotClock = Math.max(0, simulationState.shotClock - (dt / 60));

          if (simulationState.shotClock <= 0) {
            simulationState.shotClock = 0;
            updateBoxScore('A', active.name, 'tov');

            const defCarrier = getDefenderForAttacker('A', active.name);
            const tovMsg = `¡Fin de posesión! Se agotan los 24 segundos. Pérdida de ${active.name}.`;
            
            canvasMessage(tovMsg, 'warning', `¡Fin de posesión! 24 segundos.`);
            
            simulationState.possession = 'B';
            simulationState.activePlayer = defCarrier;
            simulationState.userTurn = false;
            simulationState.shotClock = 24;
            simulationState.shotClockLimit = 24;

            switchToDefensePbp();
            return;
          }
        }

        const stats = getSimulationStats(active.name);
        // Mientras el balón está en el aire tras tirar, se mueve un 15% más lento por la inercia del salto
        const modeSpeedMod = state.mode === CANVAS_STATES.BALL_IN_SHOT ? 0.85 : 1.0;
        const speed = (4 + stats.velocidad * .05 + stats.agilidad * .03) * modeSpeedMod;

        active.vx = (CANVAS_KEYS.has('d') || CANVAS_KEYS.has('arrowright') ? 1 : 0) - (CANVAS_KEYS.has('a') || CANVAS_KEYS.has('arrowleft') ? 1 : 0);
        active.vy = (CANVAS_KEYS.has('s') || CANVAS_KEYS.has('arrowdown') ? 1 : 0) - (CANVAS_KEYS.has('w') || CANVAS_KEYS.has('arrowup') ? 1 : 0);
        const length = Math.hypot(active.vx, active.vy) || 1;
        active.x += active.vx / length * speed * dt;
        active.y += active.vy / length * speed * dt;
        canvasClamp(active);

        if (state.mode === CANVAS_STATES.OFFENSE_LIVE) {
          state.ball = { x: active.x + 58, y: active.y - 8 };
        }
        // --- REGLA DE 3 SEGUNDOS EN LA ZONA PARA EL JUGADOR CON BALÓN ---
        if (state.mode === CANVAS_STATES.OFFENSE_LIVE) {
          const inLayupZone = isInsidePaint(active);
          const isPlanted = Math.hypot(active.vx, active.vy) < 0.1;

          if (inLayupZone) {
            // Empieza a contar en cuanto plantas los pies por primera vez; luego sigue contando aunque te muevas
            if (isPlanted) {
              active.zoneCountStarted = true;
            }
            if (active.zoneCountStarted) {
              active.zoneTime = (active.zoneTime || 0) + (dt / 60);
              if (active.zoneTime >= 3.0) {
                active.zoneTime = 0;
                active.zoneCountStarted = false;
                updateBoxScore('A', active.name, 'tov');

                const defCarrier = getDefenderForAttacker('A', active.name);
                const cleanAct = cleanPlayerName(active.name);
                canvasMessage(
                  `¡Violación de 3 segundos en la zona! Pérdida de ${cleanAct}.`,
                  'warning',
                  `¡3 segundos en la zona de ${cleanAct}!`
                );

                simulationState.possession = 'B';
                simulationState.activePlayer = defCarrier;
                simulationState.userTurn = false;
                simulationState.shotClock = 24;
                simulationState.shotClockLimit = 24;

                switchToDefensePbp();
                return;
              }
            }
          } else {
            // Al pisar fuera de la zona de bandeja se resetea el contador
            active.zoneTime = 0;
            active.zoneCountStarted = false;
          }
        } else {
          active.zoneTime = 0;
          active.zoneCountStarted = false;
        }
      }

      // =========================================================================
      // 2. MOVIMIENTO DE LA IA (DEFENSORES Y COMPAÑEROS SIN BALÓN)
      // =========================================================================
      // --- EVALUACIÓN DINÁMICA DE 2 CONTRA 1 (DOUBLE TEAM EN ZONA DE BANDEJA) ---
      let doubleTeamHelper = null;
      const isLiveCarrierInLayupZone = Boolean(
        active &&
        simulationState.possession === 'A' &&
        (state.mode === CANVAS_STATES.OFFENSE_LIVE || state.mode === CANVAS_STATES.SHOT_METER) &&
        canvasShotZone(active) === 'bandeja_en_carrera'
      );

      if (isLiveCarrierInLayupZone) {
        const primaryDefName = getDefenderForAttacker('A', active.name);
        const atkStats = getSimulationStats(active.name);
        const defStats = getSimulationStats(primaryDefName);

        // Evaluamos superioridad interior (finalización + fuerza vs defensa interior + fuerza + tapón)
        const atkInsidePower = (atkStats.bandeja_en_carrera * 0.45) + (atkStats.tiro_cercano * 0.30) + (atkStats.fuerza * 0.25);
        const defInsidePower = (defStats.defensa_interior * 0.50) + (defStats.fuerza * 0.30) + (defStats.tapon * 0.20);
        const mismatchDelta = atkInsidePower - defInsidePower;

        // Probabilidad base 1vs1 sin ayudas
        const rawBaseChance = 0.55 + ((atkStats.bandeja_en_carrera - defStats.defensa_interior) * 0.009);

        // Salta el 2vs1 SOLO si el atacante supera claramente en atributos interiores/fuerza o probabilidad a su defensor actual
        if (mismatchDelta >= 7 || rawBaseChance >= 0.60) {
          const otherDefenders = state.players
            .filter(p => p.team === 'B' && p.name !== primaryDefName)
            .sort((a, b) => Math.hypot(a.x - active.x, a.y - active.y) - Math.hypot(b.x - active.x, b.y - active.y));

          if (otherDefenders.length > 0) {
            doubleTeamHelper = otherDefenders[0];
          }
        }
      }

      // Aviso en el Play-by-Play / HUD cuando salta un nuevo 2vs1
      const currentDoubleKey = doubleTeamHelper && active ? `${doubleTeamHelper.name}->${active.name}` : null;
      if (currentDoubleKey && state.lastDoubleTeamKey !== currentDoubleKey) {
        state.lastDoubleTeamKey = currentDoubleKey;
        const leftOpenName = getDefenderForAttacker('B', doubleTeamHelper.name);
        canvasMessage(
          `¡2 contra 1! ${cleanPlayerName(doubleTeamHelper.name)} va a la ayuda sobre ${cleanPlayerName(active.name)} y deja libre a ${cleanPlayerName(leftOpenName)}.`,
          'info',
          `¡2vs1 sobre ${cleanPlayerName(active.name)}! (${cleanPlayerName(leftOpenName)} libre)`
        );
      } else if (!currentDoubleKey) {
        state.lastDoubleTeamKey = null;
      }

      state.players.forEach(player => {
        // --- CASO ESPECIAL: EL BALÓN ESTÁ EN EL AIRE (TIRO) O REBOTANDO ---
        if (state.mode === CANVAS_STATES.BALL_IN_SHOT || state.mode === CANVAS_STATES.BALL_REBOUND) {
          // El jugador que controla el usuario se mueve con las teclas (arriba), no con IA
          if (player === active) return;

          const pStats = getSimulationStats(player.name);
          const rebAttr = player.team === 'A' ? pStats.rebote_ofensivo : pStats.rebote_defensivo;

          // Si es el defensor del tirador (o estaba en el 2vs1 punteando), aguanta 350ms antes de girar al rebote
          if (state.mode === CANVAS_STATES.BALL_IN_SHOT && state.ball?.shooter) {
            const shooterDef = getDefenderForAttacker('A', state.ball.shooter.name);
            const wasContesting = (state.ball.contesterNames || []).includes(cleanPlayerName(player.name));
            if ((player.name === shooterDef || wasContesting) && (time - state.ball.started < 350)) {
              return;
            }
          }

          let targetX, targetY;

          if (state.mode === CANVAS_STATES.BALL_IN_SHOT) {
            // FASE A: El balón vuela hacia el aro -> Cerrar el rebote / Cargar la pintura
            const spreadAngle = (Math.PI * 0.22) + ((player.phase % 1.8) / 1.8) * (Math.PI * 0.56);
            const boxOutRadius = player.team === 'B' ? 165 : 215;
            targetX = CANVAS_COURT.hoop.x + Math.cos(spreadAngle) * boxOutRadius * (player.phase % 2 > 1 ? 1 : -1);
            targetY = CANVAS_COURT.hoop.y + Math.sin(spreadAngle) * boxOutRadius;
          } else if (state.ball) {
            // FASE B: El tiro ya ha fallado -> Ir directo a por el balón suelto
            targetX = state.ball.x;
            targetY = state.ball.y;
          } else {
            return;
          }

          const dx = targetX - player.x;
          const dy = targetY - player.y;
          const dist = Math.hypot(dx, dy) || 1;

          if (dist > 25) {
            const crashSpeed = (3.4 + (pStats.velocidad * 0.04) + (rebAttr * 0.025)) * dt;
            const step = Math.min(dist, crashSpeed);
            const targetVx = (dx / dist) * (step / Math.max(dt, 0.001));
            const targetVy = (dy / dist) * (step / Math.max(dt, 0.001));
            player.vx = player.vx + (targetVx - player.vx) * 0.25;
            player.vy = player.vy + (targetVy - player.vy) * 0.25;
            player.x += player.vx * dt;
            player.y += player.vy * dt;
          }
          canvasClamp(player);
          return;
        }

        // --- MOVIMIENTO NORMAL EN JUEGO VIVO (OFFENSE_LIVE / SHOT_METER / BALL_IN_PASS) ---
        if (player.team === 'B') {
          // --- REGLA DE 5 SEGUNDOS EN LA ZONA PARA DEFENSORES (CPU) ---
          if (state.mode === CANVAS_STATES.OFFENSE_LIVE) {
            if (canvasShotZone(player) !== 'tiro_media_distancia' && canvasShotZone(player) !== 'triple') {
              player.zoneTime = (player.zoneTime || 0) + (dt / 60);
              if (player.zoneTime >= 5.0 && !player.isClearingDefZone) {
                player.isClearingDefZone = true;
                // Salir a la zona de tiro cercano más próxima (borde exterior de la zona de bandeja)
                const clearX = player.x < 1100 ? 970 : (player.x > 1300 ? 1430 : player.x);
                const clearY = Math.max(585, player.y);
                player.defClearTarget = { x: clearX, y: clearY };
              }
            } else {
              player.zoneTime = 0;
              if (player.isClearingDefZone && player.defClearTarget) {
                if (Math.hypot(player.x - player.defClearTarget.x, player.y - player.defClearTarget.y) < 35) {
                  player.isClearingDefZone = false;
                  player.defClearTarget = null;
                }
              } else {
                player.isClearingDefZone = false;
              }
            }
          } else {
            player.zoneTime = 0;
            player.isClearingDefZone = false;
          }

          if (player.isClearingDefZone && player.defClearTarget) {
            const defStats = getSimulationStats(player.name);
            const clearSpeed = (4.1 + defStats.velocidad * 0.045) * dt;
            const dx = player.defClearTarget.x - player.x;
            const dy = player.defClearTarget.y - player.y;
            const dist = Math.hypot(dx, dy) || 1;
            player.x += (dx / dist) * Math.min(dist, clearSpeed);
            player.y += (dy / dist) * Math.min(dist, clearSpeed);
            if (dist < 30 && canvasShotZone(player) !== 'bandeja_en_carrera') {
              player.isClearingDefZone = false;
              player.defClearTarget = null;
              player.zoneTime = 0;
            }
            canvasClamp(player);
            return;
          }
          const marked = state.players.find(candidate => candidate.name === getDefenderForAttacker('B', player.name));
          if (marked) {
            const defStats = getSimulationStats(player.name);
            const atkStats = getSimulationStats(marked.name);
            const isHelpingDoubleTeam = (player === doubleTeamHelper && active);

            let targetX, targetY;
            let isRecoveringFromDouble = false;

            if (isHelpingDoubleTeam) {
              // POSICIÓN DE AYUDA 2VS1:
              // Se coloca en el lado del aro pero ligeramente abierto hacia su propia marca (a 155px del balón).
              // Así entra dentro del radio de Doble Punteo (<235px) sin hundirse debajo de la canasta,
              // permitiéndole salir rápido al perímetro si el pívot saca el balón fuera.
              player.wasDoublingUntil = time + 900;

              const toHoopX = CANVAS_COURT.hoop.x - active.x;
              const toHoopY = CANVAS_COURT.hoop.y - active.y;
              const toHoopDist = Math.hypot(toHoopX, toHoopY) || 1;
              const ux = toHoopX / toHoopDist;
              const uy = toHoopY / toHoopDist;

              // Vector perpendicular para abrirse un poco hacia el lado donde está su marca original
              const sideSign = marked.x >= active.x ? 1 : -1;
              const perpX = -uy * sideSign;
              const perpY = ux * sideSign;

              const helpFrontDist = (state.mode === CANVAS_STATES.SHOT_METER) ? 95 : 140;
              const helpSideOffset = (state.mode === CANVAS_STATES.SHOT_METER) ? 45 : 68;

              targetX = active.x + (ux * helpFrontDist) + (perpX * helpSideOffset);
              targetY = active.y + (uy * helpFrontDist) + (perpY * helpSideOffset);
            } else {
              // DEFENSA INDIVIDUAL A SU MARCA ASIGNADA (O RECUPERACIÓN TRAS PASAR EL BALÓN FUERA)
              isRecoveringFromDouble = Boolean(player.wasDoublingUntil && player.wasDoublingUntil > time);
              const isCarrier = marked.name === simulationState.activePlayer;

              let baseDistance = 145;
              if (isCarrier) {
                const shooterThreat = (atkStats.triple + atkStats.tiro_media_distancia) / 2;
                const defAggression = defStats.defensa_exterior;
                baseDistance = clamp(170 - (shooterThreat * 0.45) + ((80 - defAggression) * 0.4), 100, 185);
                if (state.mode === CANVAS_STATES.BALL_IN_SHOT || state.mode === CANVAS_STATES.SHOT_METER) baseDistance = 80;
              } else {
                baseDistance = 210;
              }

              const atkSpeedNow = Math.hypot(marked.vx, marked.vy);
              const atkSpeedPrev = Math.hypot(player.lastAttackerVx || 0, player.lastAttackerVy || 0);
              const dotDirection = (marked.vx * (player.lastAttackerVx || 0)) + (marked.vy * (player.lastAttackerVy || 0));

              const startedMoving = atkSpeedPrev < 0.15 && atkSpeedNow > 0.5;
              const changedDirection = dotDirection < 0 && atkSpeedNow > 0.5;

              if (isCarrier && (startedMoving || changedDirection)) {
                const agilityAdvantage = (atkStats.agilidad * 0.6 + atkStats.velocidad * 0.4) - (defStats.defensa_exterior * 0.5 + defStats.agilidad * 0.5);
                if (Math.random() < clamp(0.40 + (agilityAdvantage * 0.008), 0.20, 0.75)) {
                  const reactionLag = clamp(180 + (agilityAdvantage * 4), 100, 420);
                  player.reactionDelayUntil = time + reactionLag;
                }
              }
              player.lastAttackerVx = marked.vx;
              player.lastAttackerVy = marked.vy;

              const toHoopX = CANVAS_COURT.hoop.x - marked.x;
              const toHoopY = CANVAS_COURT.hoop.y - marked.y;
              const toHoopDistance = Math.hypot(toHoopX, toHoopY) || 1;

              targetX = marked.x + (toHoopX / toHoopDistance) * baseDistance;
              targetY = marked.y + (toHoopY / toHoopDistance) * baseDistance;
            }

            const dx = targetX - player.x;
            const dy = targetY - player.y;
            const targetDistanceNow = Math.hypot(dx, dy) || 1;

            const isClassicMode = simulationState.settings?.shotMode !== 'meter';
            const isChargingMeter = state.mode === CANVAS_STATES.SHOT_METER;

            let speedFactor = 1.0;
            if (player.screenStunUntil && player.screenStunUntil > time) {
              speedFactor = 0.15;
            } else if (!isHelpingDoubleTeam && player.reactionDelayUntil && player.reactionDelayUntil > time) {
              speedFactor = 0.35;
            } else if (isChargingMeter) {
              // Mientras cargas la barra de tiro, los defensores cierran mucho más despacio (52%)
              // para compensar el tiempo que el tirador permanece quieto cargando
              speedFactor = 0.52;
            } else if (isHelpingDoubleTeam) {
              speedFactor = 1.12;
            } else if (isRecoveringFromDouble && isClassicMode) {
              speedFactor = 1.18;
            }

            // En general, en el modo Barra de tiro los defensores tienen un 8% menos de velocidad punta
            // y arrancan menos brusco para que las ventajas generadas se mantengan al tirar
            const modeSpeedMult = isClassicMode ? 1.0 : 0.92;
            const baseDefSpeed = (3.8 + defStats.velocidad * 0.045 + defStats.agilidad * 0.025) * modeSpeedMult;
            const defensiveSpeed = baseDefSpeed * speedFactor;
            const travel = Math.min(targetDistanceNow, defensiveSpeed * dt);

            const targetVx = (dx / targetDistanceNow) * (travel / Math.max(dt, 0.001));
            const targetVy = (dy / targetDistanceNow) * (travel / Math.max(dt, 0.001));
            const lerpSpeed = isChargingMeter
              ? 0.12
              : ((isHelpingDoubleTeam || (isRecoveringFromDouble && isClassicMode)) ? 0.28 : (isClassicMode ? 0.22 : 0.16));
            player.vx = player.vx + (targetVx - player.vx) * lerpSpeed;
            player.vy = player.vy + (targetVy - player.vy) * lerpSpeed;

            player.x += player.vx * dt;
            player.y += player.vy * dt;
          }
       } else if (player !== active && state.mode === CANVAS_STATES.OFFENSE_LIVE) {
          const stats = getSimulationStats(player.name);
          const offensiveSpeed = 4.0 + stats.velocidad * 0.05 + stats.agilidad * 0.03;

          // --- REGLA UNIVERSAL DE 3 SEGUNDOS Y SALIDA DIRECTA SIN PAUSAS ---
          const isInitialInterior = player.originalPaintY && isInsidePaint({ x: player.originalPaintX || player.x, y: player.originalPaintY });

          if (isInsidePaint(player) && !player.isClearingPaint && !player.isWaitingOutside && !player.paintClearTarget && !player.rollTarget) {
            player.zoneTime = (player.zoneTime || 0) + (dt / 60);
            if (player.zoneTime >= 3.0) {
              player.zoneTime = 0;
              player.paintStayUntil = 0;
              player.isClearingPaint = true;

              // Si es un pívot inicial, guardamos su origen para que pueda volver luego
              if (isInitialInterior && !player.originalPaintX) {
                player.originalPaintX = player.x;
                player.originalPaintY = player.y;
              }

              // Destino de salida: si es pívot, sale al borde lateral de la pintura; si es exterior, va directo al perímetro fuera del triple
              if (isInitialInterior) {
                const escapeLeft = 860;
                const escapeRight = 1540;
                const chosenX = player.x <= 1200 ? escapeLeft : escapeRight;
                const safeY = clamp(player.y, 650, 920);
                player.paintClearTarget = { x: chosenX, y: safeY };
              } else {
                const teammates = state.players.filter(p => p.team === 'A' && p !== player);
                let rightCount = 0, leftCount = 0;
                teammates.forEach(tm => {
                  if (tm.x >= CANVAS_COURT.hoop.x) rightCount++;
                  else leftCount++;
                });
                const exitSide = rightCount >= leftCount ? -1 : 1;
                player.paintClearTarget = {
                  x: CANVAS_COURT.hoop.x + exitSide * 580,
                  y: 860
                };
              }
            }
          } else if (player.paintClearTarget) {
            const targetCoord = player.paintClearTarget;
            const dx = targetCoord.x - player.x;
            const dy = targetCoord.y - player.y;
            const distance = Math.hypot(dx, dy) || 1;

            const moveSpeed = (offensiveSpeed * 0.95) * dt;
            player.x += (dx / distance) * Math.min(distance, moveSpeed);
            player.y += (dy / distance) * Math.min(distance, moveSpeed);

            if (distance < 30) {
              if (isInitialInterior) {
                // Lógica específica para pívots: borde exterior -> pausa fuera -> retorno a la pintura
                if (player.isClearingPaint) {
                  player.isClearingPaint = false;
                  player.isWaitingOutside = true;
                  player.waitOutsideUntil = time + 2500;
                } else if (player.isWaitingOutside && time >= player.waitOutsideUntil) {
                  player.isWaitingOutside = false;
                  player.paintClearTarget = {
                    x: player.originalPaintX,
                    y: player.originalPaintY
                  };
                } else if (isInsidePaint(player)) {
                  player.paintClearTarget = null;
                }
              } else {
                // Para exteriores o jugadores normales: salida limpia directa sin paradas intermedias
                player.paintClearTarget = null;
              }
            }
          }

          // --- GESTIÓN DE BLOQUEOS (PICK AND ROLL) Y CORTES HACIA CANASTA ---
          if (player.isSettingScreen && player.screenTargetDefender && !player.screenPlanted) {
            const def = player.screenTargetDefender;
            const hnd = player.screenHandler || active;
            const sideToCenter = hnd.x < CANVAS_COURT.hoop.x ? 1 : -1;
            const targetX = def.x + (sideToCenter * 66);
            const targetY = def.y + 12;

            const dx = targetX - player.x;
            const dy = targetY - player.y;
            const dist = Math.hypot(dx, dy) || 1;

            if (dist > 40) {
              const step = Math.min(dist, offensiveSpeed * dt);
              player.vx = (dx / dist) * (step / Math.max(dt, 0.001));
              player.vy = (dy / dist) * (step / Math.max(dt, 0.001));
              player.x += player.vx * dt;
              player.y += player.vy * dt;
            } else {
              player.x = targetX;
              player.y = targetY;
              player.screenAnchorX = targetX;
              player.screenAnchorY = targetY;
              player.vx = 0;
              player.vy = 0;
              player.isSettingScreen = false;
              player.screenPlanted = true;
              player.pickUntil = time + 1800;

              const defenderStats = getSimulationStats(def.name);
              const blockerStats = stats;
              const defResistencia = (defenderStats.fuerza * 0.5) + (defenderStats.agilidad * 0.5);
              const ventajaFisica = blockerStats.fuerza - defResistencia;
              const esquivaBloqueo = Math.random() < clamp(0.40 + (defResistencia - blockerStats.fuerza) * 0.005, 0.20, 0.70);

              let stunMs = esquivaBloqueo
                ? clamp(200 + (Math.random() * 60), 180, 260)
                : clamp(360 + (ventajaFisica * 2.5), 280, 460);

              def.screenStunUntil = time + stunMs;

              const handlerStats = getSimulationStats(hnd.name);
              const manejo = (0.40 * handlerStats.manejo_balon) + (0.30 * handlerStats.velocidad) + (0.30 * handlerStats.agilidad);
              const atqVal = (0.75 * manejo) + (0.25 * blockerStats.fuerza);
              const defVal = (0.35 * defenderStats.defensa_exterior) + (0.25 * defenderStats.agilidad) + (0.20 * defenderStats.velocidad) + (0.20 * defenderStats.fuerza);
              const deltaVal = atqVal - defVal;
              const switchChance = clamp(0.55 + (deltaVal * 0.003), 0.25, 0.80);

              const didSwitch = Math.random() < switchChance;
              simulationState.mismatchActive = didSwitch;

              const blockerDefName = getDefenderForAttacker('A', player.name);

              if (didSwitch) {
                swapMatchups('A', hnd.name, player.name);
                canvasMessage(`Pick and roll: ¡Cambio de marcas! ${blockerDefName} salta con ${hnd.name}.`, 'info');
              } else {
                if (!simulationState.matchups.A) simulationState.matchups.A = {};
                if (!simulationState.matchups.B) simulationState.matchups.B = {};
                simulationState.matchups.A[hnd.name] = def.name;
                simulationState.matchups.A[player.name] = blockerDefName;
                simulationState.matchups.B[def.name] = hnd.name;
                simulationState.matchups.B[blockerDefName] = player.name;
                canvasMessage(`Pick and roll: ${def.name} supera el bloqueo y mantiene su marca.`, 'warning');
              }
            }
          } else if (player.screenPlanted) {
            player.x = player.screenAnchorX;
            player.y = player.screenAnchorY;
            player.vx = 0;
            player.vy = 0;

            const distHandler = active ? Math.hypot(active.x - player.x, active.y - player.y) : 0;

            // ANTES: time >= player.pickUntil || distHandler > 200 (esperaba demasiado)
            // AHORA: Reducimos el tiempo de espera (1100ms en vez de 1800ms) o si el manejador se aleja un poco (160px)
            if (time >= (player.pickStart + 1100) || distHandler > 160) {
              player.screenPlanted = false;
              player.isSettingScreen = false;
              player.screenTargetDefender = null;
              player.screenHandler = null;

              player.rollTarget = { x: CANVAS_COURT.hoop.x, y: CANVAS_COURT.hoop.y + 130 };
              player.paintStayUntil = 0;
              player.isClearingPaint = false;
            }
          } else if (player.rollTarget) {
            const dx = player.rollTarget.x - player.x;
            const dy = player.rollTarget.y - player.y;
            const distance = Math.hypot(dx, dy) || 1;

            if (distance >= 30 && !player.paintStayUntil) {
              const rollSpeed = (offensiveSpeed * 0.85) * dt;
              player.x += (dx / distance) * Math.min(distance, rollSpeed);
              player.y += (dy / distance) * Math.min(distance, rollSpeed);
            } else if (!player.paintStayUntil) {
              player.paintStayUntil = time + 3000;
            } else if (time < player.paintStayUntil) {
              player.x += Math.sin(time / 450 + player.phase) * 0.25 * dt;
              player.y += Math.cos(time / 550 + player.phase) * 0.15 * dt;
            } else {
              // Si es un pívot inicial, al terminar el stay vuelve a su sitio
              if (isInitialInterior) {
                player.paintStayUntil = 0;
                player.paintClearTarget = { x: player.originalPaintX, y: player.originalPaintY };
                player.rollTarget = null;
              } else {
                player.paintStayUntil = 0;
                
                // En lugar de teletransportar, calculamos el lado libre y les asignamos el rollTarget para que caminen hacia allá
                const teammates = state.players.filter(p => p.team === 'A' && p !== player);
                let rightCount = 0, leftCount = 0;
                teammates.forEach(tm => {
                  if (tm.x >= CANVAS_COURT.hoop.x) rightCount++;
                  else leftCount++;
                });
                const exitSide = rightCount >= leftCount ? -1 : 1;
                
                // Asignamos el destino de forma fluida (sin saltos bruscos)
                player.rollTarget = {
                  x: CANVAS_COURT.hoop.x + (exitSide * 580),
                  y: 860
                };
                
                // Opcional: si ya están viajando hacia su destino final, permitimos que al llegar se queden fijos:
                if (Math.abs(player.x - (CANVAS_COURT.hoop.x + (exitSide * 580))) < 40) {
                  player.rollTarget = null;
                }
              }
            }
          } else {
            player.x += Math.sin(time / 900 + player.phase) * 0.35 * dt;
            player.y += Math.cos(time / 1100 + player.phase) * 0.25 * dt;
          }
        }
        canvasClamp(player);
      });

      // =========================================================================
      // 3. COLISIONES FÍSICAS ENTRE JUGADORES (BOX OUT NATURAL)
      // =========================================================================
      const anchoredShooter = state.mode === CANVAS_STATES.SHOT_METER ? state.shotMeter?.shooter : null;

      for (let first = 0; first < state.players.length; first++) {
        for (let second = first + 1; second < state.players.length; second++) {
          const a = state.players[first];
          const b = state.players[second];
          const dx = b.x - a.x;
          const dy = b.y - a.y;
          const distance = Math.hypot(dx, dy) || 1;
          const minimum = a.r + b.r + 5;
          if (distance < minimum) {
            const overlap = minimum - distance;
            const nx = dx / distance;
            const ny = dy / distance;

            // Un jugador en el aire tirando o con bloqueo plantado NO puede ser desplazado
            const aFixed = (a === anchoredShooter) || Boolean(a.screenPlanted);
            const bFixed = (b === anchoredShooter) || Boolean(b.screenPlanted);

            if (aFixed && !bFixed) {
              b.x += nx * overlap;
              b.y += ny * overlap;
              canvasClamp(b);
            } else if (bFixed && !aFixed) {
              a.x -= nx * overlap;
              a.y -= ny * overlap;
              canvasClamp(a);
            } else if (!aFixed && !bFixed) {
              const push = overlap / 2;
              a.x -= nx * push;
              a.y -= ny * push;
              b.x += nx * push;
              b.y += ny * push;
              canvasClamp(a);
              canvasClamp(b);
            }
          }
        }
      }

      // =========================================================================
      // 4. VUELO DEL PASE
      // =========================================================================
      if (state.mode === CANVAS_STATES.BALL_IN_PASS && state.ball) {
        const target = state.ball.target;
        const dx = target.x - state.ball.x;
        const dy = target.y - state.ball.y;
        const distance = Math.hypot(dx, dy);
        if (distance < 18) {
          simulationState.activePlayer = target.name;
          simulationState.userTurn = true;
          state.ball = null;
          state.mode = CANVAS_STATES.OFFENSE_LIVE;
          renderSimulationScreen();
        } else {
          state.ball.x += dx / distance * 28 * dt;
          state.ball.y += dy / distance * 28 * dt;
        }
      }

     // =========================================================================
      // 5. VUELO DEL TIRO Y RESOLUCIÓN
      // =========================================================================
      if (state.mode === CANVAS_STATES.BALL_IN_SHOT && state.ball && !state.shotResolved) {
        const shooter = state.ball.shooter;
        const progress = clamp((time - state.ball.started) / 950, 0, 1);
        const arc = Math.sin(progress * Math.PI);
        state.ball.x = shooter.x + (1200 - shooter.x) * progress;
        state.ball.y = shooter.y + (349 - shooter.y) * progress - arc * 300;
        if (progress >= 1) {
          state.shotResolved = true;

          const shotChance = state.ball.shotChance ?? canvasProbability(shooter).chance;
          const missChance = 1 - shotChance;
          const contesters = state.ball.contesterNames || [];
          const defender = state.ball.primaryDefenderName || getDefenderForAttacker('A', shooter.name);
          const defenderPlayer = state.players.find(player => player.name === defender);

          const multiBlockBonus = contesters.length >= 2 ? 0.025 : 0;
          const blockProb = clamp(.045 + multiBlockBonus + (getSimulationStats(defender).tapon - getSimulationStats(shooter)[state.ball.shotType]) * .0025, .008, .18);
          const blocked = defenderPlayer && Math.hypot(defenderPlayer.x - shooter.x, defenderPlayer.y - shooter.y) < 105 && Math.random() < blockProb;

          const cleanDef = cleanPlayerName(defender);

          // Etiqueta limpia para los banners y la tarjeta final (sin nombres de defensores para evitar que desborde)
          const contestTag = contesters.length >= 2
            ? 'Doble punteo'
            : (contesters.length === 1 ? 'Punteado' : 'Tiro abierto');

          // Frase limpia para cuando entra la canasta
          const contestOutcomeText = contesters.length >= 2
            ? `Doble punteo de ${contesters.slice(0, 2).join(' y ')}${contesters.length > 2 ? ' (+ayuda)' : ''}.`
            : (contesters.length === 1 ? `Punteado por ${contesters[0]}.` : `Tiro abierto.`);

          // Frase con el fallo de timing (Pronto / Tarde) exclusiva para cuando se falla el tiro en modo barra
          const missOutcomeText = state.ball.isMeterShot && state.ball.timingHtml
            ? `${state.ball.timingHtml} · ${contestOutcomeText}`
            : contestOutcomeText;

          if (blocked) {
            updateBoxScore('B', defender, 'blk');
            const blockMsg = buildOutcomeText({
              successChance: (1 - blockProb) * 100,
              failChance: blockProb * 100,
              actionText: `${cleanPlayerName(shooter.name)} intenta ${getShotPhrase(state.ball.shotType)}.`,
              outcomeText: `${cleanDef} tapona el tiro y recupera.`,
              contestTag
            });
            canvasMessage(blockMsg, 'warning', `${cleanDef} tapona el tiro de ${cleanPlayerName(shooter.name)}.`);
            simulationState.possession = 'B';
            simulationState.activePlayer = defender;
            simulationState.userTurn = false;
            state.mode = CANVAS_STATES.OFFENSE_LIVE;
            switchToDefensePbp();
          } else if (Math.random() < shotChance) {
            simulationState.shotClock = 24;
            simulationState.shotClockLimit = 24;
            const points = state.ball.shotType === 'triple' ? 3 : 2;
            registerMadeShot('A', shooter.name, state.ball.shotType, points);
            simulationState.score.A += points;
            const passer = simulationState.lastPass?.team === 'A' ? simulationState.lastPass.player : null;
            assignAssist('A', passer, shooter.name);
            simulationState.lastPass = null;

            const displayChance = state.ball.isMeterShot ? (state.ball.naturalChance ?? 0.5) : shotChance;
            const shotPct = Math.round(displayChance * 100);
            const missPct = 100 - shotPct;

            const cleanScorer = cleanPlayerName(shooter.name);
            const cleanPasser = passer ? cleanPlayerName(passer) : null;

            const madeMsg = buildOutcomeText({
              successChance: shotPct,
              failChance: missPct,
              actionText: `¡CANASTA! ${cleanScorer} anota (+${points} pts) tras ${humanizeShotType(state.ball.shotType)}.`,
              outcomeText: cleanPasser ? `Asistencia de ${cleanPasser}. ${contestOutcomeText}` : contestOutcomeText,
              contestTag
            });

            // Banner de cuenta atrás tras meter canasta (incluye también el tipo de punteo)
            const madeBanner = `¡CANASTA! ${cleanScorer} (+${points} pts · ${shotPct}% · ${contestTag})${cleanPasser ? ` · Asist: ${cleanPasser}` : ''}`;
            canvasMessage(madeMsg, 'info', madeBanner);

            // Datos completos para la tarjeta de Canasta Ganadora (incluyendo contestTag)
            const winPayload = {
              scorer: cleanScorer,
              points: points,
              pct: shotPct,
              shotType: humanizeShotType(state.ball.shotType),
              passer: cleanPasser,
              contestTag: contestTag,
              scoreA: simulationState.score.A,
              scoreB: simulationState.score.B
            };

            checkForMatchWin(cleanScorer);

            if (simulationState.matchOver) {
              simulationState.winnerData = winPayload;
              state.winnerData = winPayload;
              state.isGameWinner = true;
              state.mode = CANVAS_STATES.CELEBRATION;
              state.celebrationText = '¡CANASTA GANADORA!';
              state.countdownUntil = null;
              state.ball = null;
            } else {
              simulationState.winnerData = null;
              state.isGameWinner = false;
              state.mode = CANVAS_STATES.OFFENSE_LIVE;
              state.ball = null;
              canvasResetCheckPositions(state, true, shooter.name, 'basket');
              renderSimulationScreen();
            }
          } else {
            simulationState.lastPass = null;
            state.mode = CANVAS_STATES.BALL_REBOUND;
            state.ball = { x: 1200, y: 349, started: time, shooter, shotType: state.ball.shotType, angle: Math.PI / 6 + Math.random() * (2 * Math.PI / 3) };
            
            const missMsg = buildOutcomeText({
              successChance: shotChance * 100,
              failChance: missChance * 100,
              actionText: `${cleanPlayerName(shooter.name)} falla ${getShotPhrase(state.ball.shotType)}.`,
              outcomeText: missOutcomeText
            });
            canvasMessage(missMsg, 'warning', `${cleanPlayerName(shooter.name)} falla ${getShotPhrase(state.ball.shotType)} (${contestTag}).`);
          }
        }
      }

      // =========================================================================
      // 6. DISPUTA DEL REBOTE EN PISTA
      // =========================================================================
      if (state.mode === CANVAS_STATES.BALL_REBOUND && state.ball) {
        const elapsed = clamp((time - state.ball.started) / 1400, 0, 1);
        const angle = state.ball.angle;
        state.ball.x = 1200 + Math.cos(angle) * (140 + elapsed * 320);
        state.ball.y = 349 + Math.sin(angle) * (140 + elapsed * 320);

        const isOutOfBounds = (
          state.ball.x <= CANVAS_COURT.left ||
          state.ball.x >= CANVAS_COURT.right ||
          state.ball.y >= CANVAS_COURT.bottom
        );

        // Ponderamos la distancia efectiva: los jugadores con más rebote/fuerza tienen mayor alcance de captura
        const winner = state.players
          .filter(player => player.team === 'A' || player.team === 'B')
          .sort((a, b) => {
            const statsA = getSimulationStats(a.name);
            const statsB = getSimulationStats(b.name);
            const rebA = a.team === 'A' ? statsA.rebote_ofensivo : statsA.rebote_defensivo;
            const rebB = b.team === 'A' ? statsB.rebote_ofensivo : statsB.rebote_defensivo;
            // Bonus de alcance en píxeles según atributo de rebote y fuerza
            const reachBonusA = ((rebA - 65) * 0.7) + ((statsA.fuerza - 65) * 0.3);
            const reachBonusB = ((rebB - 65) * 0.7) + ((statsB.fuerza - 65) * 0.3);

            const distA = Math.hypot(a.x - state.ball.x, a.y - state.ball.y) - reachBonusA;
            const distB = Math.hypot(b.x - state.ball.x, b.y - state.ball.y) - reachBonusB;
            return distA - distB;
          })[0];

        const winnerStats = winner ? getSimulationStats(winner.name) : null;
        const winnerRebAttr = winner ? (winner.team === 'A' ? winnerStats.rebote_ofensivo : winnerStats.rebote_defensivo) : 60;
        const catchRadius = 65 + Math.max(0, (winnerRebAttr - 60) * 0.8);
        const playerCaughtBall = winner && Math.hypot(winner.x - state.ball.x, winner.y - state.ball.y) < catchRadius;

        if (playerCaughtBall || isOutOfBounds || elapsed >= 1.0) {
          state.ball = null;
          state.mode = CANVAS_STATES.OFFENSE_LIVE;

          if (isOutOfBounds) {
            const receiver = simulationState.teams.B[0];
            simulationState.possession = 'B';
            simulationState.activePlayer = receiver;
            simulationState.userTurn = false;

            const outMsg = `El balón sale fuera de banda. Saca ${receiver}.`;
            canvasMessage(outMsg, 'warning');
            renderSimulationScreen();
            switchToDefensePbp();
            return;
          }

          const isOffensive = winner.team === 'A';
          updateBoxScore(winner.team, winner.name, 'reb', 1);
          updateBoxScore(winner.team, winner.name, isOffensive ? 'oreb' : 'dreb', 1);

          simulationState.possession = winner.team;
          simulationState.activePlayer = winner.name;
          simulationState.userTurn = (winner.team === 'A');

          if (winner.team === 'B') {
            const rebMsg = `${winner.name} captura el rebote defensivo.`;
            canvasMessage(rebMsg, 'warning');
            renderSimulationScreen();
            switchToDefensePbp();
          } else if (winner.team === 'A') {
            const rebMsg = `${winner.name} captura el rebote ofensivo.`;
            canvasMessage(rebMsg, 'info');
            simulationState.shotClock = 14;
            simulationState.shotClockLimit = 14;
            renderSimulationScreen();
          }
        }
      }
    }

    function canvasDraw(state, time) {
      const { context: ctx, canvas, image } = state;
      ctx.clearRect(0, 0, canvas.width, canvas.height);
      if (image.complete && image.naturalWidth) ctx.drawImage(image, 0, 0, canvas.width, canvas.height);
      else { ctx.fillStyle = '#b78352'; ctx.fillRect(0, 0, canvas.width, canvas.height); ctx.strokeStyle = '#f9e3b0'; ctx.lineWidth = 8; ctx.strokeRect(273, 152, 1855, 1636); }
      const active = state.players.find(player => player.name === simulationState.activePlayer);
      state.players.forEach(player => {
        ctx.save();
        if (player.team === 'A' && player.name === simulationState.activePlayer && simulationState.possession === 'A') { 
          ctx.shadowColor = '#d9ff8d'; 
          ctx.shadowBlur = 20 + Math.sin(time / 160) * 6; 
        }
        ctx.fillStyle = player.team === 'A' ? '#2563eb' : '#dc2626';
        ctx.strokeStyle = player.team === 'A' ? '#60a5fa' : '#f87171';
        ctx.lineWidth = 4; ctx.beginPath(); ctx.arc(player.x, player.y, player.r, 0, Math.PI * 2); ctx.fill(); ctx.stroke();
        ctx.shadowBlur = 0; ctx.fillStyle = '#fff'; ctx.font = 'bold 26px sans-serif'; ctx.textAlign = 'center'; ctx.fillText(player.number, player.x, player.y + 9);
        ctx.fillStyle = '#0a1215dd'; ctx.fillRect(player.x - 92, player.y + 55, 184, 31); ctx.fillStyle = '#e2e8f0'; ctx.font = 'bold 23px sans-serif'; ctx.fillText(cleanPlayerName(player.name), player.x, player.y + 79);
        ctx.restore();
      });
      if (active && simulationState.possession === 'A' && (state.mode === CANVAS_STATES.OFFENSE_LIVE || state.mode === CANVAS_STATES.BALL_IN_SHOT || state.mode === CANVAS_STATES.BALL_REBOUND)) {
          const dx = active.vx; const dy = active.vy; const length = Math.hypot(dx, dy);
          if (length > .1) {
            ctx.strokeStyle = '#d9ff8d'; ctx.lineWidth = 7; ctx.beginPath(); ctx.moveTo(active.x + dx / length * 60, active.y + dy / length * 60); ctx.lineTo(active.x + dx / length * 100, active.y + dy / length * 100); ctx.stroke();
          }
      }
      if (state.ball) {
        const radius = state.mode === CANVAS_STATES.BALL_IN_SHOT ? 24 + Math.sin(clamp((time - (state.ball.started || time)) / 950, 0, 1) * Math.PI) * 12 : 24;
        ctx.fillStyle = '#ea580c'; ctx.strokeStyle = '#111'; ctx.lineWidth = 5; ctx.beginPath(); ctx.arc(state.ball.x, state.ball.y, radius, 0, Math.PI * 2); ctx.fill(); ctx.stroke();
      }
      // ==========================================================
      // DIBUJO DE LA BARRA DE TIRO (MODO TIMING 2K)
      // ==========================================================
      const activeMeter = (state.mode === CANVAS_STATES.SHOT_METER && state.shotMeter)
        ? {
            x: state.shotMeter.shooter.x,
            y: state.shotMeter.shooter.y,
            value: state.shotMeter.value,
            greenThreshold: state.shotMeter.greenThreshold,
            isGreen: state.shotMeter.value >= state.shotMeter.greenThreshold,
            timingTag: state.shotMeter.value >= state.shotMeter.greenThreshold ? '¡VERDE!' : '',
            timingColor: '#2eff7b'
          }
        : (state.lastMeterFeedback && time < state.lastMeterFeedback.until ? state.lastMeterFeedback : null);

      if (activeMeter) {
        ctx.save();
        const barW = 26;
        const barH = 150;
        // Colocar la barra a la derecha del jugador (o a la izquierda si está muy pegado a la banda derecha)
        const offsetX = activeMeter.x > 1980 ? -90 : 66;
        const barX = activeMeter.x + offsetX;
        const barY = activeMeter.y - barH / 2 - 10;

        // Resplandor verde si se ha soltado en verde o está ahora mismo dentro de la zona verde
        if (activeMeter.isGreen) {
          ctx.shadowColor = '#39ff88';
          ctx.shadowBlur = 28;
        }

        // 1. Fondo oscuro de la barra
        ctx.fillStyle = '#091216ee';
        ctx.strokeStyle = activeMeter.isGreen ? '#39ff88' : '#e2e8f0';
        ctx.lineWidth = 4;
        if (ctx.roundRect) {
          ctx.beginPath();
          ctx.roundRect(barX, barY, barW, barH, 12);
          ctx.fill();
          ctx.stroke();
        } else {
          ctx.fillRect(barX, barY, barW, barH);
          ctx.strokeRect(barX, barY, barW, barH);
        }
        ctx.shadowBlur = 0;

        // 2. Zona objetivo VERDE marcada en la cima de la barra (para que veas el margen que tienes)
        const greenZoneH = Math.max(2, (1 - activeMeter.greenThreshold) * (barH - 8));
        const greenZoneY = barY + 4;
        ctx.fillStyle = 'rgba(57, 255, 136, 0.28)';
        ctx.fillRect(barX + 4, greenZoneY, barW - 8, greenZoneH);

        // Línea divisoria blanca/verde donde empieza el verde
        ctx.strokeStyle = '#39ff88';
        ctx.lineWidth = 3;
        ctx.beginPath();
        ctx.moveTo(barX + 2, greenZoneY + greenZoneH);
        ctx.lineTo(barX + barW - 2, greenZoneY + greenZoneH);
        ctx.stroke();

        // 3. Relleno progresivo según lo que llevas pulsado (Rojo -> Naranja -> Verde al final)
        const innerH = barH - 8;
        const fillH = clamp(activeMeter.value, 0, 1) * innerH;
        const fillY = barY + 4 + (innerH - fillH);

        if (fillH > 0) {
          let fillColor = '#ff4d4d'; // Rojo abajo
          if (activeMeter.value >= activeMeter.greenThreshold) {
            fillColor = '#2eff7b';   // Verde brillante en la cima
          } else if (activeMeter.value >= 0.50) {
            fillColor = '#ffb443';   // Naranja en el tramo medio-alto
          }
          ctx.fillStyle = fillColor;
          ctx.fillRect(barX + 4, fillY, barW - 8, fillH);
        }

        // 4. Etiqueta flotante encima de la barra (¡EXCELENTE! / Pronto / Tarde)
        if (activeMeter.timingTag) {
          ctx.font = '900 24px sans-serif';
          ctx.textAlign = 'center';
          ctx.fillStyle = activeMeter.timingColor || (activeMeter.isGreen ? '#2eff7b' : '#ffb454');
          ctx.fillText(activeMeter.timingTag, barX + barW / 2, barY - 14);
        }

        ctx.restore();
      }
      if (state.mode === CANVAS_STATES.CELEBRATION) {
        // Fondo oscurecido con viñeta
        ctx.fillStyle = '#0a1215ea';
        ctx.fillRect(0, 0, canvas.width, canvas.height);

        const winData = state.winnerData || simulationState.winnerData;

        if ((state.isGameWinner || simulationState.matchOver) && winData) {
          // ==========================================
          // TARJETA ESPECIAL DE CANASTA GANADORA (ESCALA 2400x1792)
          // ==========================================
          const cx = canvas.width / 2;
          const cy = canvas.height / 2;

          ctx.save();

          // 1. Resplandor exterior
          const pulse = Math.sin(time / 180) * 12;
          ctx.shadowColor = '#d9ff8d';
          ctx.shadowBlur = 50 + pulse;

          // 2. Fondo de la tarjeta central (escala 2000 x 1050)
          const cardW = 2000;
          const cardH = 1050;
          const cardX = cx - cardW / 2;
          const cardY = cy - cardH / 2;

          ctx.fillStyle = '#102021';
          ctx.strokeStyle = '#d9ff8d';
          ctx.lineWidth = 10;
          
          if (ctx.roundRect) {
            ctx.beginPath();
            ctx.roundRect(cardX, cardY, cardW, cardH, 40);
            ctx.fill();
            ctx.stroke();
          } else {
            ctx.fillRect(cardX, cardY, cardW, cardH);
            ctx.strokeRect(cardX, cardY, cardW, cardH);
          }
          ctx.shadowBlur = 0;

          // 3. Badge superior "¡CANASTA GANADORA!"
          ctx.fillStyle = '#d9ff8d';
          const badgeW = 600;
          const badgeH = 80;
          const badgeX = cx - badgeW / 2;
          const badgeY = cardY + 70;
          if (ctx.roundRect) {
            ctx.beginPath();
            ctx.roundRect(badgeX, badgeY, badgeW, badgeH, 20);
            ctx.fill();
          } else {
            ctx.fillRect(badgeX, badgeY, badgeW, badgeH);
          }

          ctx.fillStyle = '#0a1517';
          ctx.font = '900 44px sans-serif';
          ctx.textAlign = 'center';
          ctx.fillText('¡CANASTA GANADORA!', cx, badgeY + 56);

          // 4. Nombre del anotador
          ctx.fillStyle = '#ffffff';
          ctx.font = '900 130px sans-serif';
          ctx.textAlign = 'center';
          ctx.fillText(cleanPlayerName(winData.scorer || 'Jugador'), cx, cardY + 310);

          // 5. Subtítulo de la acción (+2/+3 puntos tras tipo de tiro · Punteo)
          ctx.fillStyle = '#9cbab3';
          ctx.font = '700 48px sans-serif';
          ctx.textAlign = 'center';
          const subtitleContest = winData.contestTag ? ` · ${winData.contestTag}` : '';
          ctx.fillText(`+${winData.points || 2} puntos tras ${winData.shotType || 'tiro'}${subtitleContest}`, cx, cardY + 410);

          // 6. Píldoras estadísticas gigantes (Acierto, Asistencia y Marcador)
          const statY = cardY + 530;
          const statsList = [
            `Acierto: ${winData.pct ?? 50}%`,
            winData.passer ? `Asistencia: ${cleanPlayerName(winData.passer)}` : (winData.contestTag || 'Tiro individual'),
            `Marcador: ${winData.scoreA ?? simulationState.score.A} - ${winData.scoreB ?? simulationState.score.B}`
          ];

          ctx.font = '800 42px sans-serif';
          const pillGap = 34;
          const pillW = 540;
          const pillH = 110;
          const totalPillsW = statsList.length * pillW + (statsList.length - 1) * pillGap;
          let startPillX = cx - totalPillsW / 2;

          statsList.forEach(text => {
            ctx.fillStyle = '#14282a';
            ctx.strokeStyle = '#315c59';
            ctx.lineWidth = 4;
            if (ctx.roundRect) {
              ctx.beginPath();
              ctx.roundRect(startPillX, statY, pillW, pillH, 24);
              ctx.fill();
              ctx.stroke();
            } else {
              ctx.fillRect(startPillX, statY, pillW, pillH);
              ctx.strokeRect(startPillX, statY, pillW, pillH);
            }

            ctx.fillStyle = '#d9ff8d';
            ctx.textAlign = 'center';
            ctx.fillText(text, startPillX + pillW / 2, statY + 70);
            startPillX += pillW + pillGap;
          });

          // 7. Pie de tarjeta
          ctx.fillStyle = '#6d948c';
          ctx.font = '700 38px sans-serif';
          ctx.textAlign = 'center';
          ctx.fillText('Cargando estadísticas finales del partido...', cx, cardY + 880);

          ctx.restore();
        } else if (state.countdownUntil) {
          // ==========================================
          // CUENTA ATRÁS REGULAR (3-2-1-¡YA!)
          // ==========================================
          const diff = state.countdownUntil - time;
          let countText = '¡YA!';
          if (diff > 2500) countText = '3';
          else if (diff > 1500) countText = '2';
          else if (diff > 500) countText = '1';
          else countText = '¡YA!';

          ctx.fillStyle = '#f4f7fb';
          ctx.font = '700 52px sans-serif';
          ctx.textAlign = 'center';
          ctx.fillText(state.celebrationText || 'Preparados...', canvas.width / 2, canvas.height / 2 - 90);
          ctx.fillStyle = '#d9ff8d';
          ctx.font = '900 160px sans-serif';
          ctx.fillText(countText, canvas.width / 2, canvas.height / 2 + 80);
        }
      }
      const feedback = document.getElementById('sim-canvas-feedback');
      if (feedback && active) {
        const probability = canvasProbability(active);
        const numContesters = probability.contesters?.length || 0;
        const contestLabel = numContesters >= 2
          ? `<span style="color:#ff6b6b">Doble punteo (${numContesters})</span>`
          : (numContesters === 1 ? `<span style="color:#ffb454">Punteado</span>` : `<span style="color:#d9ff8d">Abierto</span>`);
        feedback.innerHTML = `Zona: <strong>${humanizeShotType(probability.type)}</strong> · ${contestLabel}<br>Acierto estimado: <strong>${Math.round(probability.chance * 100)}%</strong><br>${escapeHtml(simulationState.currentEvent || 'En ataque')}`;
      }
      const score = document.querySelector('.sim-canvas-score');
      if (score) score.textContent = `A ${simulationState.score.A} - ${simulationState.score.B} B`;

      // Actualizar valor numérico del reloj de posesión
      const clockVal = Math.ceil(simulationState.shotClock || 0);
      const clockEl = document.getElementById('sim-shotclock-val');
      const clockWrap = document.getElementById('sim-canvas-shotclock');
      if (clockEl) {
        clockEl.textContent = clockVal;
      }
      if (clockWrap) {
        if (clockVal <= 5) {
          clockWrap.style.color = '#ff6b6b';
        } else if (clockVal <= 10) {
          clockWrap.style.color = '#ffb454';
        } else {
          clockWrap.style.color = '#d9ff8d';
        }
      }
      // Mostrar/ocultar el mini contador de 3 segundos en la zona para el jugador con balón
      const zoneClockWrap = document.getElementById('sim-canvas-zoneclock');
      const zoneClockVal = document.getElementById('sim-zoneclock-val');
      if (zoneClockWrap && zoneClockVal) {
        const showZoneTimer = Boolean(
          active &&
          simulationState.possession === 'A' &&
          state.mode === CANVAS_STATES.OFFENSE_LIVE &&
          active.zoneCountStarted &&
          active.zoneTime > 0 &&
          isInsidePaint(active)
        );
        if (showZoneTimer) {
          const remainingZone = Math.max(0, 3.0 - active.zoneTime);
          zoneClockWrap.style.display = 'flex';
          zoneClockVal.textContent = remainingZone.toFixed(1);
          zoneClockWrap.style.color = remainingZone <= 1.0 ? '#ff6b6b' : '#ffb454';
          zoneClockWrap.style.borderColor = remainingZone <= 1.0 ? '#ff6b6b' : '#ffb454';
        } else {
          zoneClockWrap.style.display = 'none';
        }
      }
    }

    function startSimulationRoster() {
      if (!window.confirm('¿Seguro que quieres empezar el partido?')) return;
      clearSimulationMessageTimer();
      if (simulationState.pendingCpuTimeout) {
        clearTimeout(simulationState.pendingCpuTimeout);
        simulationState.pendingCpuTimeout = null;
      }
      if (simulationState.pendingFinishTimeout) {
        clearTimeout(simulationState.pendingFinishTimeout);
        simulationState.pendingFinishTimeout = null;
      }
      if (simulationState.pendingFollowupTimeout) {
        clearTimeout(simulationState.pendingFollowupTimeout);
        simulationState.pendingFollowupTimeout = null;
      }
      if (simulationState.canvas) destroyCanvasSimulation();

      // --- LIMPIEZA COMPLETA DE EVENTOS Y MENSAJES ANTERIORES ---
      simulationState.currentEvent = 'Saque inicial. Check en el centro.';
      simulationState.messageQueue = [];
      simulationState.canvasResetReason = 'basket';
      // ----------------------------------------------------------

      const { teamA, teamB } = buildSimulationRoster();
      simulationState.teams = { A: teamA, B: teamB };
      simulationState.score = { A: 0, B: 0 };
      simulationState.possession = 'A';
      simulationState.activePlayer = teamA[0];
      simulationState.userTurn = true;
      simulationState.winner = null;
      simulationState.rewardApplied = false;
      simulationState.statsRecorded = false;
      simulationState.matchOver = false;
      simulationState.mismatchActive = false;
      simulationState.lastPass = null;
      simulationState.boxScore = {};
      simulationState.shotClock = 24;
      simulationState.shotClockLimit = 24;
      simulationState.pbpActionsCount = 0;
      simulationState.pbpActionsLimit = 8;
      for (const [team, players] of [['A', teamA], ['B', teamB]]) {
        for (const player of players) {
          simulationState.boxScore[getBoxScoreKey(team, player)] = {
            pts: 0, reb: 0, ast: 0, stl: 0, blk: 0, tov: 0, oreb: 0, dreb: 0,
            fgm: 0, fga: 0, tpm: 0, tpa: 0, fgp: 0, tpp: 0
          };
        }
      }
      simulationState.matchups = { A: {}, B: {} };
      teamA.forEach((player, index) => { simulationState.matchups.A[player] = teamB[index] || teamB[0]; });
      teamB.forEach((player, index) => { simulationState.matchups.B[player] = teamA[index] || teamA[0]; });
      beginMatch();
    }

    function pushSimulationMessage(text, type = 'info') {
      const cleanText = formatDisplayNames(text);
      if (simulationState.messageQueue.length >= SIMULATION_FEED_LIMIT) {
        simulationState.messageQueue = [];
      }
      simulationState.messageQueue.push({ text: cleanText, type });
      renderSimulationScreen();
    }

    function clearSimulationMessageTimer() {
      if (simulationState.messageTimeout) {
        clearTimeout(simulationState.messageTimeout);
        simulationState.messageTimeout = null;
      }
    }

    function triggerCpuTurn() {
      if (simulationState.matchOver || simulationState.phase !== 'live') return;
      if (simulationState.possession !== 'B') return;
      simulationState.userTurn = false;
      renderSimulationScreen();

      if (simulationState.pendingCpuTimeout) {
        clearTimeout(simulationState.pendingCpuTimeout);
      }

      simulationState.pendingCpuTimeout = setTimeout(() => {
        if (simulationState.matchOver || simulationState.phase !== 'live') return;

        // Sumar una acción a la posesión actual de la CPU
        simulationState.pbpActionsCount = (simulationState.pbpActionsCount || 0) + 1;

        // Comprobar si se ha agotado el límite de jugadas sin tiro
        if (simulationState.pbpActionsCount >= simulationState.pbpActionsLimit) {
          const carrier = simulationState.activePlayer || simulationState.teams.B[0];
          updateBoxScore('B', carrier, 'tov');

          const userRecoverer = getDefenderForAttacker('B', carrier);
          const tovMsg = `¡Fin de posesión de la CPU! Se agotan los 24 segundos sin tiro. Pérdida de ${carrier}.`;

          switchToOffenseAfterDefense(userRecoverer, tovMsg, `¡Fin de posesión CPU! Pérdida de ${carrier}.`);
          return;
        }

        const action = chooseCpuAction();
        if (action.type === 'pass') {
          resolvePass('B', action.from, action.to);
        } else if (action.type === 'pick') {
          resolvePickAndRoll('B', action.handler, action.blocker);
        } else {
          resolveShot('B', action.from, action.shotType);
        }
      }, Math.round(SIMULATION_CPU_DELAY_MS / (simulationState.pbpSpeed || 1)));
    }

    function chooseCpuAction() {
      const team = 'B';
      const teammates = getTeammates(team);
      const shooter = simulationState.activePlayer;
      const randomRoll = Math.random();
      if (randomRoll < 0.3) {
        const recipients = teammates.filter(player => player !== shooter);
        return { type: 'pass', from: shooter, to: recipients[Math.floor(Math.random() * recipients.length)] };
      }
      if (randomRoll < 0.6) {
        const blocker = teammates.filter(player => player !== shooter)[Math.floor(Math.random() * (teammates.length - 1))];
        return { type: 'pick', handler: shooter, blocker };
      }
      const shotTypes = ['tiro_cercano', 'bandeja_en_carrera', 'tiro_media_distancia', 'triple'];
      return { type: 'shot', from: shooter, shotType: shotTypes[Math.floor(Math.random() * shotTypes.length)] };
    }

    function handleUserAction(actionType, payload) {
      if (simulationState.matchOver || simulationState.userTurn === false || simulationState.phase !== 'live' || simulationState.pendingFollowupTimeout) return;
      if (actionType === 'pass') {
        resolvePass('A', payload.from, payload.to);
      } else if (actionType === 'pick') {
        resolvePickAndRoll('A', payload.handler, payload.blocker);
      } else if (actionType === 'shot') {
        resolveShot('A', payload.from, payload.shotType);
      }
    }

    function beginMatch() {
      simulationState.phase = 'live';
      simulationState.possession = 'A';
      simulationState.activePlayer = simulationState.teams.A[0];
      simulationState.userTurn = true;
      simulationState.winner = null;
      simulationState.pendingCanvasCountdown = true;
      simulationState.canvasResetReason = 'basket';
      clearSimulationMessageTimer();
      simulationState.currentEvent = 'Saque inicial. Check en el centro.';
      simulationState.messageQueue = [{ text: '¡Comienza el partido! El equipo A toma la primera posesión.', type: 'info' }];
      renderSimulationScreen();
    }

    function resetSimulationStateForNewMatch() {
      simulationState.score = { A: 0, B: 0 };
      simulationState.possession = 'A';
      simulationState.activePlayer = null;
      simulationState.userTurn = true;
      simulationState.winner = null;
      simulationState.rewardApplied = false;
      simulationState.matchOver = false;
      simulationState.mismatchActive = false;
      simulationState.lastPass = null;
      simulationState.winnerData = null;
      simulationState.currentEvent = '';
      simulationState.boxScore = {};
      simulationState.messageQueue = [];
      simulationState.selectedTeamA = [];
      simulationState.selectionFormat = null;
      simulationState.matchups = { A: {}, B: {} };
      simulationState.shotClock = 24;
      simulationState.shotClockLimit = 24;
      simulationState.pbpActionsCount = 0;
      simulationState.pbpActionsLimit = 8;
      clearSimulationMessageTimer();
      if (simulationState.pendingCpuTimeout) {
        clearTimeout(simulationState.pendingCpuTimeout);
        simulationState.pendingCpuTimeout = null;
      }
      if (simulationState.pendingFinishTimeout) {
        clearTimeout(simulationState.pendingFinishTimeout);
        simulationState.pendingFinishTimeout = null;
      }
      if (simulationState.pendingFollowupTimeout) {
        clearTimeout(simulationState.pendingFollowupTimeout);
        simulationState.pendingFollowupTimeout = null;
      }
      if (simulationState.canvas) {
        simulationState.canvas.isGameWinner = false;
        simulationState.canvas.winnerData = null;
      }
    }

    function scheduleSimulationFollowup(callback) {
      if (simulationState.pendingFollowupTimeout) {
        clearTimeout(simulationState.pendingFollowupTimeout);
      }
      simulationState.pendingFollowupTimeout = setTimeout(() => {
        simulationState.pendingFollowupTimeout = null;
        if (simulationState.phase === 'live' && !simulationState.matchOver) {
          callback();
        }
      }, Math.round(SIMULATION_FOLLOWUP_DELAY_MS / (simulationState.pbpSpeed || 1)));
    }

    function updateBoxScore(team, playerName, statKey, value = 1) {
      const key = getBoxScoreKey(team, playerName);
      if (!simulationState.boxScore[key]) {
        simulationState.boxScore[key] = {
          pts: 0, reb: 0, ast: 0, stl: 0, blk: 0, tov: 0, oreb: 0, dreb: 0,
          fgm: 0, fga: 0, tpm: 0, tpa: 0, fgp: 0, tpp: 0
        };
      }
      simulationState.boxScore[key][statKey] += value;
    }

    function registerAttempt(team, playerName, shotType) {
      const entry = getBoxScoreEntry(team, playerName);
      if (!entry) return;
      entry.fga += 1;
      if (shotType === 'triple') {
        entry.tpa += 1;
      }
    }

    function registerMadeShot(team, playerName, shotType, points) {
      const entry = getBoxScoreEntry(team, playerName);
      if (!entry) return;
      entry.fgm += 1;
      entry.pts += points;
      if (shotType === 'triple') {
        entry.tpm += 1;
      }
    }

    function evaluateMultiContest(state, shooter, shotType = null) {
      const canvasState = state || simulationState.canvas;
      if (!canvasState || !shooter) return { totalPenalty: 0, contesters: [], primaryDefender: null };

      const hoopX = (CANVAS_COURT && CANVAS_COURT.hoop) ? CANVAS_COURT.hoop.x : 1200;
      const hoopY = (CANVAS_COURT && CANVAS_COURT.hoop) ? CANVAS_COURT.hoop.y : 349;
      const zone = shotType || canvasShotZone(shooter);
      const isPerimeter = (zone === 'triple' || zone === 'tiro_media_distancia');

      const defenders = (canvasState.players || []).filter(p => p.team === 'B');
      if (!defenders.length) return { totalPenalty: 0, contesters: [], primaryDefender: null };

      // Vector desde el tirador hacia el aro
      const toHoopX = hoopX - shooter.x;
      const toHoopY = hoopY - shooter.y;
      const distHoop = Math.hypot(toHoopX, toHoopY) || 1;

      const MAX_CONTEST_DIST = 235; // Radio en el que un defensor cercano llega a puntear
      const now = performance.now();
      const contesters = [];

      defenders.forEach(def => {
        const contestDistance = Math.hypot(def.x - shooter.x, def.y - shooter.y);
        if (contestDistance >= MAX_CONTEST_DIST || contestDistance <= 1) return;

        const toDefX = def.x - shooter.x;
        const toDefY = def.y - shooter.y;

        // Coseno del ángulo entre la línea tirador->aro y tirador->defensor
        const cosAngle = (toHoopX * toDefX + toHoopY * toDefY) / (distHoop * contestDistance);

        let positionFactor = 0;
        if (cosAngle > 0.65) {
          // 1. TOTALMENTE DELANTE (cono frontal entre tirador y canasta)
          positionFactor = 1.0;
        } else if (cosAngle > 0.12) {
          // 2. EN EL COSTADO / LATERAL (punteo lateral reducido)
          positionFactor = 0.35 + (cosAngle - 0.12) * 0.55;
        } else {
          // 3. DETRÁS / ESPALDA GANADA (cosAngle <= 0.12) -> 0 punteo
          positionFactor = 0;
        }

        if (positionFactor <= 0) return;

        const isLackingAwareness = Boolean(
          (def.reactionDelayUntil && def.reactionDelayUntil > now) ||
          (def.screenStunUntil && def.screenStunUntil > now)
        );
        const awarenessMod = isLackingAwareness ? 0.35 : 1.0;

        const defStats = getSimulationStats(def.name);
        const defAttr = isPerimeter ? (defStats.defensa_exterior || 60) : (defStats.defensa_interior || 60);
        const qualityMod = ((defAttr * 0.8) + ((defStats.tapon || 60) * 0.2)) / 75;

        // Penalización individual de este defensor
        const individualPenalty = (MAX_CONTEST_DIST - Math.max(50, contestDistance)) * 0.00105 * qualityMod * awarenessMod * positionFactor;

        if (individualPenalty > 0.015) {
          contesters.push({
            defender: def,
            dist: contestDistance,
            cosAngle,
            positionFactor,
            penalty: individualPenalty
          });
        }
      });

      // Ordenamos de mayor a menor impacto en el punteo
      contesters.sort((a, b) => b.penalty - a.penalty);

      let totalPenalty = 0;
      contesters.forEach((c, idx) => {
        if (idx === 0) {
          // Defensor que más puntea el tiro (sea su marca o una ayuda que estaba delante)
          totalPenalty += c.penalty;
        } else {
          // 2º, 3º defensor punteando a la vez: suman penalización extra acumulada
          const multiHandFactor = idx === 1 ? 0.65 : 0.40;
          totalPenalty += (c.penalty * multiHandFactor) + 0.035;
        }
      });

      return {
        totalPenalty: Math.min(0.48, totalPenalty),
        contesters,
        primaryDefender: contesters[0]?.defender || null
      };
    }

    function assignAssist(team, passFrom, scorer) {
      if (!passFrom || !scorer || passFrom === scorer) return;
      updateBoxScore(team, passFrom, 'ast', 1);
    }

    function completeTurnAfterAction(team, reasonText) {
      if (simulationState.matchOver) return;
      if (simulationState.possession === team) {
        simulationState.userTurn = team === 'A';
      } else {
        const nextTeam = team === 'A' ? 'B' : 'A';
        simulationState.possession = nextTeam;
        simulationState.userTurn = nextTeam === 'A';
      }
      if (reasonText) {
        pushSimulationMessage(reasonText, 'warning');
      }
      renderSimulationScreen();
      if (simulationState.userTurn === false && !simulationState.matchOver) {
        triggerCpuTurn();
      }
    }

    function checkForMatchWin(lastScorer = null) {
      const scoreDifference = simulationState.score.A - simulationState.score.B;
      const winningTeam = simulationState.score.A >= simulationState.settings.winScore && scoreDifference >= 2
        ? 'A'
        : simulationState.score.B >= simulationState.settings.winScore && scoreDifference <= -2
          ? 'B'
          : null;
      if (winningTeam) {
        simulationState.matchOver = true;
        simulationState.winner = winningTeam;
        
        const winTitle = simulationState.winner === 'A'
          ? `¡Victoria! Canasta ganadora de ${cleanPlayerName(lastScorer || simulationState.activePlayer || 'Equipo A')}.`
          : `¡Final! Equipo B se lleva la victoria.`;

        // Fijamos el evento para que la pantalla final y el banner lean la canasta ganadora
        simulationState.currentEvent = winTitle;

        if (simulationState.messageQueue.length >= SIMULATION_FEED_LIMIT) {
          simulationState.messageQueue.shift();
        }
        simulationState.messageQueue.push({
          text: `¡Equipo ${simulationState.winner === 'A' ? 'A' : 'B'} gana el partido (${simulationState.score.A} - ${simulationState.score.B})!`,
          type: 'info'
        });

        renderSimulationScreen();
        simulationState.pendingFinishTimeout = setTimeout(() => {
          simulationState.pendingFinishTimeout = null;
          simulationState.phase = 'finished';
          renderSimulationScreen();
        }, SIMULATION_RESULT_DELAY_MS);
      }
    }
    
    function calculateMatchReward() {
      const won = simulationState.winner === 'A';
      const isMeterMode = simulationState.settings?.shotMode === 'meter';
      const scoreA = Number(simulationState.score?.A || 0);
      const scoreB = Number(simulationState.score?.B || 0);
      const diff = scoreA - scoreB;

      const teamA = simulationState.teams?.A || [];
      const teamB = simulationState.teams?.B || [];

      // 1. Media del equipo rival
      const oppOveralls = teamB.map(name => Number(cardById(norm(name))?.overall || 70));
      const avgOppOvr = oppOveralls.length
        ? oppOveralls.reduce((sum, val) => sum + val, 0) / oppOveralls.length
        : 70;

      // 2. Resultado escalado por la media del rival
      const BASE_COINS = 350;
      const resultVsOpp = won
        ? Math.round(clamp(30 + (avgOppOvr - 68) * 9, 10, 140))
        : Math.round(clamp(-180 + (avgOppOvr - 68) * 9, -240, -80));

      // 3. Puntos anotados y diferencia en el marcador
      const scoreDelta = (scoreA * 2) + (diff * 6);

      // 4. Estadísticas acumuladas del Box Score de tu equipo (Equipo A)
      const totalsA = teamA.reduce((acc, player) => {
        const s = getBoxScoreEntry('A', player) || {};
        acc.fgm += s.fgm || 0;
        acc.fga += s.fga || 0;
        acc.tpm += s.tpm || 0;
        acc.tpa += s.tpa || 0;
        acc.ast += s.ast || 0;
        acc.reb += s.reb || ((s.oreb || 0) + (s.dreb || 0));
        acc.stl += s.stl || 0;
        acc.blk += s.blk || 0;
        acc.tov += s.tov || 0;
        return acc;
      }, { fgm: 0, fga: 0, tpm: 0, tpa: 0, ast: 0, reb: 0, stl: 0, blk: 0, tov: 0 });

      const fg2m = Math.max(0, totalsA.fgm - totalsA.tpm);
      const fg2a = Math.max(0, totalsA.fga - totalsA.tpa);
      const fg2Miss = Math.max(0, fg2a - fg2m);
      const tpMiss = Math.max(0, totalsA.tpa - totalsA.tpm);

      const twoPtDelta = (fg2m * 5) - (fg2Miss * 7);
      const threePtDelta = (totalsA.tpm * 10) - (tpMiss * 6);
      const playmakingDelta = (totalsA.ast * 6) + (totalsA.reb * 3);
      const defenseDelta = ((totalsA.stl + totalsA.blk) * 8) - (totalsA.tov * 10);

      // 5. MVP del partido (mismo criterio que el Box Score)
      const allPlayers = [...teamA.map(p => ['A', p]), ...teamB.map(p => ['B', p])];
      const mvp = allPlayers.reduce((best, [team, player]) => {
        const s = getBoxScoreEntry(team, player) || {};
        const reb = s.reb || ((s.oreb || 0) + (s.dreb || 0));
        const rating = (s.pts || 0) + reb + (s.ast || 0) + (s.stl || 0) + (s.blk || 0) - (s.tov || 0);
        const pts = s.pts || 0;
        if (!best || rating > best.rating || (rating === best.rating && pts > best.pts)) {
          return { team, player, rating, pts };
        }
        return best;
      }, null);

      const mvpIsMine = mvp?.team === 'A';
      const mvpDelta = mvp ? (mvpIsMine ? 30 : -25) : 0;

      // 6. Subtotal, mínimo garantizado y multiplicador Barra de tiro
      const rawSubtotal = BASE_COINS + resultVsOpp + scoreDelta + twoPtDelta + threePtDelta + playmakingDelta + defenseDelta + mvpDelta;
      const subtotal = Math.max(25, rawSubtotal);
      const multiplier = isMeterMode ? 2 : 1;
      const total = subtotal * multiplier;

      const lines = [
        { label: 'Base del partido', amount: BASE_COINS, kind: 'base' },
        { label: won ? 'Victoria vs rival' : 'Derrota vs rival', amount: resultVsOpp },
        { label: 'Marcador', amount: scoreDelta },
        { label: 'Tiros de 2', amount: twoPtDelta },
        { label: 'Triples', amount: threePtDelta },
        { label: 'Asistencias y rebotes', amount: playmakingDelta },
        { label: 'Defensa y pérdidas', amount: defenseDelta }
      ];

      if (mvp) {
        lines.push({
          label: mvpIsMine ? 'MVP (Tu equipo)' : 'MVP (Rival)',
          amount: mvpDelta
        });
      }

      if (rawSubtotal < 25) {
        lines.push({ label: 'Mínimo garantizado', amount: 25 - rawSubtotal });
      }

      return { won, isMeterMode, multiplier, subtotal, total, avgOppOvr, lines };
    }

    async function applyMatchReward() {
      if (simulationState.rewardApplied || !clubState.profile || !simulationState.winner) return;
      simulationState.rewardApplied = true;

      // Capturamos el estado del torneo ANTES de cualquier await para evitar que se pierda al pulsar "Volver al torneo"
      const wasTournamentMatch = Boolean(simulationState.inTournamentMatch);
      const tournamentId = simulationState.activeTournamentId;

      const reward = calculateMatchReward();
      const won = reward.won;
      const totalReward = reward.total;

      const prevCoins = Number(clubState.profile.coins || 0);
      const targetCoins = prevCoins + totalReward;
      const targetWins = Number(clubState.profile.wins || 0) + (won ? 1 : 0);
      const targetLosses = Number(clubState.profile.losses || 0) + (won ? 0 : 1);

      clubState.profile.coins = targetCoins;
      clubState.profile.wins = targetWins;
      clubState.profile.losses = targetLosses;

      if (supabaseClient && clubState.session) {
        const userId = clubState.session.user.id;

        try {
          await supabaseClient.rpc('record_match_result', {
            did_win: won,
            reward_coins: Math.min(500, totalReward)
          });
        } catch (e) {
          console.warn('record_match_result:', e);
        }

        await supabaseClient
          .from('profiles')
          .update({
            coins: targetCoins,
            wins: targetWins,
            losses: targetLosses
          })
          .eq('id', userId);

        if (wasTournamentMatch && tournamentId) {
          const tourney = getTournamentById(tournamentId);
          const prog = getTournamentProgress(tournamentId);
          const roundNum = prog.current_round || 1;
          const roundObj = tourney?.rounds[roundNum - 1];
          const bonusCoins = won ? (roundObj?.bonus || 0) : 0;

          const { data: tRes, error: tErr } = await supabaseClient.rpc('complete_tournament_round', {
            p_tournament_id: tournamentId,
            p_round: roundNum,
            p_won: won,
            p_bonus_coins: bonusCoins
          });

          if (tErr) {
            console.error('Error guardando ronda del torneo:', tErr.message);
          } else if (tRes) {
            clubState.tournaments[tournamentId] = {
              tournament_id: tournamentId,
              current_round: tRes.current_round,
              status: tRes.status === 'completed' ? 'completed' : 'in_progress'
            };
            simulationState.tournamentMatchOutcome = {
              won,
              roundNum,
              roundName: roundObj?.name || `Ronda ${roundNum}`,
              bonusCoins: tRes.bonus_coins || 0,
              rewardCardId: tRes.reward_card_id || null,
              fallbackCoins: tRes.fallback_coins || 0,
              isChampion: won && roundNum === 4 && tRes.status === 'completed'
            };
            delete simulationState.tournamentOpponentCache[`${tournamentId}_r${roundNum}`];
          }
        }

        await loadClubData();
        if (simulationState.phase === 'finished' || simulationState.phase === 'lobby') {
          renderSimulationScreen();
        }
      } else {
        saveLocalClub();
      }
    }

    function recordSimulationPlayerStats() {
      if (simulationState.statsRecorded || !clubState.profile) return;
      const players = simulationState.teams.A.map(player => ['A', player]);
      const mvp = players.reduce((best, [team, player]) => {
        const stats = getBoxScoreEntry(team, player) || {};
        const rating = (stats.pts || 0) + (stats.reb || 0) + (stats.ast || 0) + (stats.stl || 0) + (stats.blk || 0) - (stats.tov || 0);
        return !best || rating > best.rating ? { team, player, rating } : best;
      }, null);
      for (const [team, player] of players) {
        const card = cardById(norm(player));
        if (!card) continue;
        const game = getBoxScoreEntry(team, player) || {};
        const entry = clubState.playerStats[card.id] || { games: 0, points: 0, assists: 0, rebounds: 0, blocks: 0, steals: 0, turnovers: 0, fgm: 0, fga: 0, tpm: 0, tpa: 0, rating: 0, mvps: 0 };
        entry.games += 1;
        entry.points += game.pts || 0;
        entry.assists += game.ast || 0;
        entry.rebounds += game.reb || 0;
        entry.blocks += game.blk || 0;
        entry.steals += game.stl || 0;
        entry.turnovers += game.tov || 0;
        entry.fgm += game.fgm || 0;
        entry.fga += game.fga || 0;
        entry.tpm += game.tpm || 0;
        entry.tpa += game.tpa || 0;
        entry.rating += (game.pts || 0) + (game.reb || 0) + (game.ast || 0) + (game.stl || 0) + (game.blk || 0) - (game.tov || 0);
        entry.mvps += mvp?.player === player && mvp.team === team ? 1 : 0;
        const games = entry.games;
        entry.pointsPerGame = (entry.points / games).toFixed(1);
        entry.assistsPerGame = (entry.assists / games).toFixed(1);
        entry.reboundsPerGame = (entry.rebounds / games).toFixed(1);
        entry.blocksPerGame = (entry.blocks / games).toFixed(1);
        entry.stealsPerGame = (entry.steals / games).toFixed(1);
        entry.turnoversPerGame = (entry.turnovers / games).toFixed(1);
        entry.fieldGoalPercentage = entry.fga ? `${((entry.fgm / entry.fga) * 100).toFixed(1)}%` : '0.0%';
        entry.threePointPercentage = entry.tpa ? `${((entry.tpm / entry.tpa) * 100).toFixed(1)}%` : '0.0%';
        entry.ratingPerGame = (entry.rating / games).toFixed(1);
        clubState.playerStats[card.id] = entry;
      }
      const identity = clubState.session?.user?.id || clubState.profile.email;
      localStorage.setItem(`basket-club-player-stats-${identity}`, JSON.stringify(clubState.playerStats));
      if (supabaseClient && clubState.session) {
        Promise.all(Object.entries(clubState.playerStats).map(([cardId, stats]) => supabaseClient.from('player_stats').upsert({ user_id: clubState.session.user.id, card_id: cardId, stats }, { onConflict: 'user_id,card_id' })))
          .catch(error => { clubState.error = error.message; });
      }
      simulationState.statsRecorded = true;
    }

    // Garantiza que ningún defensor ni atacante esté duplicado (1 a 1 estricto)
    function ensureValidMatchups() {
      const user = simulationState.teams.A || [];
      const cpu = simulationState.teams.B || [];
      if (!user.length || !cpu.length) return;

      if (!simulationState.matchups) simulationState.matchups = { A: {}, B: {} };
      if (!simulationState.matchups.A) simulationState.matchups.A = {};
      if (!simulationState.matchups.B) simulationState.matchups.B = {};

      const assignedDefs = new Set();
      let isCorrupted = false;

      // 1. Validar que cada atacante de A tenga un defensor de B ÚNICO
      for (const atk of user) {
        const def = simulationState.matchups.A[atk];
        if (!def || !cpu.includes(def) || assignedDefs.has(def)) {
          isCorrupted = true;
          break;
        }
        assignedDefs.add(def);
      }

      // 2. Si falta alguien o hay duplicados, emparejar limpiamente 1 a 1
      if (isCorrupted || assignedDefs.size !== Math.min(user.length, cpu.length)) {
        simulationState.matchups.A = {};
        simulationState.matchups.B = {};
        user.forEach((player, index) => {
          const matchedCpu = cpu[index] || cpu[0];
          simulationState.matchups.A[player] = matchedCpu;
          simulationState.matchups.B[matchedCpu] = player;
        });
      } else {
        // Asegurar correspondencia inversa simétrica exacta
        simulationState.matchups.B = {};
        for (const [atk, def] of Object.entries(simulationState.matchups.A)) {
          simulationState.matchups.B[def] = atk;
        }
      }
    }
    
    // Garantiza que las marcas siempre sean estrictamente 1 a 1 y sin duplicados
    function swapMatchups(team, attacker1, attacker2) {
      if (!simulationState.matchups) simulationState.matchups = { A: {}, B: {} };
      if (!simulationState.matchups.A) simulationState.matchups.A = {};
      if (!simulationState.matchups.B) simulationState.matchups.B = {};

      const teamAtk = team; // 'A' o 'B'
      const teamDef = team === 'A' ? 'B' : 'A';

      // Obtener los defensores actuales garantizados
      const def1 = getDefenderForAttacker(teamAtk, attacker1);
      const def2 = getDefenderForAttacker(teamAtk, attacker2);

      // Si por alguna razón eran el mismo o no existen, no hacer swap corrupto
      if (!def1 || !def2 || def1 === def2) return;

      // Intercambio estricto y simétrico en ambas direcciones
      simulationState.matchups[teamAtk][attacker1] = def2;
      simulationState.matchups[teamAtk][attacker2] = def1;

      simulationState.matchups[teamDef][def1] = attacker2;
      simulationState.matchups[teamDef][def2] = attacker1;
    }

    function getDefenderForAttacker(team, attacker) {
      if (!simulationState.matchups) simulationState.matchups = { A: {}, B: {} };
      const teamMatchups = team === 'A' ? simulationState.matchups.A : simulationState.matchups.B;
      
      if (teamMatchups && teamMatchups[attacker]) {
        return teamMatchups[attacker];
      }

      // Si no hay asignación directa, buscar en el mapa inverso del equipo contrario
      const oppTeam = team === 'A' ? 'B' : 'A';
      const oppMatchups = simulationState.matchups[oppTeam] || {};
      for (const [oppPlayer, assignedPlayer] of Object.entries(oppMatchups)) {
        if (assignedPlayer === attacker) {
          teamMatchups[attacker] = oppPlayer;
          return oppPlayer;
        }
      }

      // Fallback seguro: emparejar por índice de plantilla para evitar que dos marquen al mismo
      const myTeam = team === 'A' ? simulationState.teams.A : simulationState.teams.B;
      const oppRoster = team === 'A' ? simulationState.teams.B : simulationState.teams.A;
      const idx = myTeam.indexOf(attacker);
      const fallbackDef = oppRoster[idx >= 0 && idx < oppRoster.length ? idx : 0];
      
      if (!teamMatchups) simulationState.matchups[team] = {};
      simulationState.matchups[team][attacker] = fallbackDef;
      return fallbackDef;
    }

    function computeTurnoverProbability(attackerName, defenderName) {
      const atk = getSimulationStats(attackerName);
      const def = getSimulationStats(defenderName);
      const P_atq = (0.55 * atk.manejo_balon) + (0.25 * atk.agilidad) + (0.20 * atk.velocidad);
      const P_def = (0.50 * def.robo) + (0.30 * def.agilidad) + (0.20 * def.velocidad);
      const delta = P_def - P_atq;
      const prob = 0.019 + (delta * 0.0009);
      return clamp(prob, 0.006, 0.045);
    }

    function computePassTurnoverProbability(attackerName, defenderName) {
      const atk = getSimulationStats(attackerName);
      const def = getSimulationStats(defenderName);
      const ballControl = (0.55 * atk.manejo_balon) + (0.25 * atk.agilidad) + (0.20 * atk.precision_pase);
      const defensivePressure = (0.45 * def.robo) + (0.35 * def.agilidad) + (0.20 * def.velocidad);
      const delta = defensivePressure - ballControl;
      return clamp(0.016 + (delta * 0.0008), 0.006, 0.045);
    }

    function resolveTurnover(team, attackerName, defenderName, lossChance) {
      const scoreEntry = getBoxScoreEntry(team, attackerName);
      if (scoreEntry) scoreEntry.tov += 1;

      const nextTeam = team === 'A' ? 'B' : 'A';
      simulationState.possession = nextTeam;
      simulationState.activePlayer = defenderName;
      simulationState.userTurn = (nextTeam === 'A');

      // Solo el 40% de las pérdidas son robos directos; el resto son pérdidas de control o balones fuera
      const isCleanSteal = Math.random() < 0.40;

      if (isCleanSteal) {
        const defEntry = getBoxScoreEntry(team === 'A' ? 'B' : 'A', defenderName);
        if (defEntry) defEntry.stl += 1;
      }

      const actionText = isCleanSteal
        ? `${defenderName} mete la mano y roba el balón a ${attackerName}.`
        : `${attackerName} pierde el control del balón y ${defenderName} recupera la posesión.`;

      const cleanBanner = isCleanSteal
        ? `${defenderName} roba el balón.`
        : `${defenderName} recupera la posesión.`;

      const fullMsg = buildOutcomeText({
        successChance: (1 - lossChance) * 100,
        failChance: lossChance * 100,
        actionText,
        outcomeText: `${describeMarcaje(nextTeam, defenderName)}.`
      });

      // Si recupera tu equipo (A), pasamos a la jugabilidad con el texto limpio para el banner
      if (nextTeam === 'A') {
        switchToOffenseAfterDefense(defenderName, fullMsg, cleanBanner);
        return;
      }

      pushSimulationMessage(fullMsg, 'warning');
      renderSimulationScreen();
      if (!simulationState.matchOver && simulationState.userTurn === false) {
        triggerCpuTurn();
      }
    }

    function tryBeforeAction(team, attackerName, probabilityCalculator = computeTurnoverProbability) {
      if (team === 'A' && simulationState.userTurn === false) {
        return false;
      }
      const defenderName = getDefenderForAttacker(team, attackerName);
      const lossChance = probabilityCalculator(attackerName, defenderName);
      if (Math.random() < lossChance) {
        resolveTurnover(team, attackerName, defenderName, lossChance);
        return true;
      }
      return false;
    }

    function resolvePass(team, fromName, toName) {
      if (team !== simulationState.possession) return;
      const pressureDefenderName = getDefenderForAttacker(team, fromName);
      const lossChance = computePassTurnoverProbability(fromName, pressureDefenderName);
      if (tryBeforeAction(team, fromName, computePassTurnoverProbability)) {
        return;
      }
      const passer = getSimulationStats(fromName);
      const defenderName = getDefenderForAttacker(team, toName);
      const defender = getSimulationStats(defenderName);
      const delta = passer.precision_pase - ((0.60 * defender.robo) + (0.40 * defender.agilidad));
      const successChance = clamp(0.93 + (delta * 0.0030), 0.82, 0.99);
      const overallSuccessChance = (1 - lossChance) * successChance;
      const overallFailChance = 1 - overallSuccessChance;
      if (Math.random() < successChance) {
        simulationState.activePlayer = toName;
        simulationState.possession = team;
        simulationState.userTurn = team === 'A';
        simulationState.lastPass = { team, player: fromName };
        pushSimulationMessage(buildOutcomeText({
          successChance: overallSuccessChance * 100,
          failChance: overallFailChance * 100,
          actionText: `${fromName} pasa a ${toName}.`
        }), 'info');
        renderSimulationScreen();
      } else {
        const defEntry = getBoxScoreEntry(team === 'A' ? 'B' : 'A', defenderName);
        if (defEntry) defEntry.stl += 1;
        const passEntry = getBoxScoreEntry(team, fromName);
        if (passEntry) passEntry.tov += 1;
        const nextTeam = team === 'A' ? 'B' : 'A';
        simulationState.possession = nextTeam;
        simulationState.activePlayer = defenderName;
        simulationState.userTurn = (nextTeam === 'A');

        const actionText = `${fromName} pierde el pase. ${defenderName} intercepta y recupera.`;
        const fullMsg = buildOutcomeText({
          successChance: overallSuccessChance * 100,
          failChance: overallFailChance * 100,
          actionText,
          outcomeText: `${describeMarcaje(nextTeam, defenderName)}.`
        });

        // Si recupera tu equipo (A), transicionar limpiamente con motivo 'steal' y el nombre real del recuperador
        if (nextTeam === 'A') {
          switchToOffenseAfterDefense(defenderName, fullMsg, `${defenderName} intercepta el pase.`);
          return;
        }

        pushSimulationMessage(fullMsg, 'warning');
      }
      if (simulationState.userTurn === false && !simulationState.matchOver) {
        triggerCpuTurn();
      }
    }

    function resolvePickAndRoll(team, handlerName, blockerName) {
      if (team !== simulationState.possession) return;
      if (tryBeforeAction(team, handlerName)) {
        return;
      }
      const handler = getSimulationStats(handlerName);
      const blocker = getSimulationStats(blockerName);
      const defensor = getSimulationStats(getDefenderForAttacker(team, handlerName));
      const manejo = (0.40 * handler.manejo_balon) + (0.30 * handler.velocidad) + (0.30 * handler.agilidad);
      const atq = (0.75 * manejo) + (0.25 * blocker.fuerza);
      const def = (0.35 * defensor.defensa_exterior) + (0.25 * defensor.agilidad) + (0.20 * defensor.velocidad) + (0.20 * defensor.fuerza);
      const delta = atq - def;
      const switchChance = clamp(0.60 + (delta * 0.0055), 0.25, 0.88);
      const failChance = clamp(1 - switchChance, 0.15, 0.70);
      const handlerDefender = getDefenderForAttacker(team, handlerName);
      const blockerDefender = getDefenderForAttacker(team, blockerName);
      simulationState.mismatchActive = Math.random() < switchChance;
      simulationState.activePlayer = handlerName;
      if (simulationState.mismatchActive) {
        // Swap estricto usando la función bidireccional
        swapMatchups(team, handlerName, blockerName);

        pushSimulationMessage(buildOutcomeText({
          successChance: switchChance * 100,
          failChance: failChance * 100,
          actionText: `Pick and roll: ${handlerName} gana ventaja y cambian las marcas.`,
          outcomeText: `${blockerDefender} pasa a marcar a ${handlerName} y ${handlerDefender} pasa a marcar a ${blockerName}.`
        }), 'info');
      } else {
        // Asegurar consistencia sin duplicar
        const oppTeam = team === 'A' ? 'B' : 'A';
        simulationState.matchups[team][handlerName] = handlerDefender;
        simulationState.matchups[team][blockerName] = blockerDefender;
        simulationState.matchups[oppTeam][handlerDefender] = handlerName;
        simulationState.matchups[oppTeam][blockerDefender] = blockerName;

        pushSimulationMessage(buildOutcomeText({
          successChance: switchChance * 100,
          failChance: failChance * 100,
          actionText: `Pick and roll: los defensores ${handlerDefender} y ${blockerDefender} impiden cambiar las marcas.`,
          outcomeText: `${handlerDefender} sigue marcando a ${handlerName} y ${blockerDefender} sigue marcando a ${blockerName}.`
        }), 'info');
      }
      simulationState.userTurn = team === 'A';
      renderSimulationScreen();
      if (simulationState.userTurn === false && !simulationState.matchOver) {
        triggerCpuTurn();
      }
    }

    function resolveShot(team, shooterName, shotType) {
      if (team !== simulationState.possession) return;
      if (tryBeforeAction(team, shooterName)) {
        return;
      }
      const shooter = getSimulationStats(shooterName);
      const defenderName = getDefenderForAttacker(team, shooterName);
      const defender = getSimulationStats(defenderName);
      const shotAttrMap = {
        tiro_cercano: 'tiro_cercano',
        bandeja_en_carrera: 'bandeja_en_carrera',
        tiro_media_distancia: 'tiro_media_distancia',
        triple: 'triple'
      };
      const shotAttr = shotAttrMap[shotType] || 'tiro_cercano';
      const defenseKey = (shotType === 'tiro_cercano' || shotType === 'bandeja_en_carrera') ? 'defensa_interior' : 'defensa_exterior';

      // Evaluar en PBP si el tiro sale abierto, punteado por su marca o con doble punteo de un compañero de ayuda
      const defTeam = team === 'A' ? 'B' : 'A';
      const otherDefenders = (simulationState.teams[defTeam] || []).filter(p => p !== defenderName);
      const helpDefenderName = otherDefenders.length ? otherDefenders[Math.floor(Math.random() * otherDefenders.length)] : null;
      const helpStats = helpDefenderName ? getSimulationStats(helpDefenderName) : null;

      const rollContest = Math.random();
      let pbpContestPenalty = 0;
      let contestTag = '';
      let contestOutcomeText = '';

      const cleanDef = cleanPlayerName(defenderName);
      const cleanHelp = helpDefenderName ? cleanPlayerName(helpDefenderName) : null;

      if (cleanHelp && rollContest < 0.25) {
        // 25% de las veces en PBP llega una ayuda defensiva y hacen doble punteo
        const helpDefVal = helpStats[defenseKey] || 65;
        pbpContestPenalty = 0.08 + ((helpDefVal - 65) * 0.0015);
        contestTag = `Doble punteo`;
        contestOutcomeText = `Doble punteo entre ${cleanDef} y ${cleanHelp}.`;
      } else if (rollContest < 0.80) {
        // 55% de las veces punteo individual de su defensor
        pbpContestPenalty = 0.03;
        contestTag = `Punteado`;
        contestOutcomeText = `Punteado por ${cleanDef}.`;
      } else {
        // 20% logra tirar abierto
        pbpContestPenalty = -0.04;
        contestTag = 'Tiro abierto';
        contestOutcomeText = `Logra tirar abierto ante ${cleanDef}.`;
      }

      const multiBlockBonus = contestTag.startsWith('Doble') ? 0.025 : 0;
      const blockProb = clamp(0.045 + multiBlockBonus + ((defender.tapon - shooter[shotAttr]) * 0.0025), 0.008, 0.16);
      const baseMap = {
        tiro_cercano: 0.50,         // Antes 0.60
        bandeja_en_carrera: 0.46,   // Antes 0.55
        tiro_media_distancia: 0.37, // Antes 0.45
        triple: 0.31                // Antes 0.38
      };
      const clampMap = {
        tiro_cercano: [0.22, 0.86],
        bandeja_en_carrera: [0.20, 0.82],
        tiro_media_distancia: [0.14, 0.72],
        triple: [0.10, 0.62]
      };
      const base = baseMap[shotType] || 0.60;
      const delta = shooter[shotAttr] - defender[defenseKey];
      const shotChance = clamp(base + (delta * 0.010) - pbpContestPenalty, clampMap[shotType][0], clampMap[shotType][1]);
      const missChance = clamp(1 - shotChance, 0.14, 0.88);
      registerAttempt(team, shooterName, shotType);

      if (Math.random() < blockProb) {
        const blockEntry = getBoxScoreEntry(team === 'A' ? 'B' : 'A', defenderName);
        if (blockEntry) blockEntry.blk += 1;
        pushSimulationMessage(buildOutcomeText({
          successChance: shotChance * 100,
          failChance: missChance * 100,
          actionText: `${cleanPlayerName(shooterName)} intenta ${getShotPhrase(shotType)}.`,
          outcomeText: contestOutcomeText,
          contestTag
        }), 'warning');
        scheduleSimulationFollowup(() => {
          pushSimulationMessage(buildOutcomeText({
            successChance: blockProb * 100,
            failChance: (1 - blockProb) * 100,
            actionText: `${cleanDef} tapona ${getShotPhrase(shotType)} de ${cleanPlayerName(shooterName)}.`,
            contestTag
          }), 'warning');
          resolveLooseBallAfterBlock(team, shooterName, defenderName, shotType);
        });
        return;
      }

      const made = Math.random() < shotChance;
      const points = shotType === 'triple' ? 3 : 2;
      if (made) {
        simulationState.score[team] += points;
        registerMadeShot(team, shooterName, shotType, points);
        if (simulationState.possession === 'A' && simulationState.activePlayer !== shooterName) {
          simulationState.activePlayer = shooterName;
        }
        const lastPass = simulationState.lastPass && simulationState.lastPass.team === team ? simulationState.lastPass.player : null;
        if (lastPass && lastPass !== shooterName) {
          assignAssist(team, lastPass, shooterName);
        }
        pushSimulationMessage(buildOutcomeText({
          successChance: shotChance * 100,
          failChance: missChance * 100,
          actionText: `¡${points} puntos anotados por ${cleanPlayerName(shooterName)} tras ${humanizeShotType(shotType)}!`,
          outcomeText: contestOutcomeText,
          contestTag
        }), 'info');
        checkForMatchWin(shooterName);
        if (!simulationState.matchOver) {
          simulationState.possession = team;
          simulationState.activePlayer = shooterName;
          simulationState.userTurn = team === 'A';
          simulationState.pbpActionsCount = 0;
          simulationState.pbpActionsLimit = 8;
          renderSimulationScreen();
          if (simulationState.userTurn === false) {
            triggerCpuTurn();
          }
        }
      } else {
        pushSimulationMessage(buildOutcomeText({
          successChance: shotChance * 100,
          failChance: missChance * 100,
          actionText: `${cleanPlayerName(shooterName)} falla ${getShotPhrase(shotType)}.`,
          outcomeText: contestOutcomeText,
          contestTag
        }), 'warning');
        scheduleSimulationFollowup(() => resolveRebound(team, shooterName, defenderName, shotType));
      }
    }

    function resolveLooseBallAfterBlock(team, shooterName, defenderName, shotType) {
      const defender = getSimulationStats(defenderName);
      const attacker = getSimulationStats(shooterName);
      const defScore = (0.40 * defender.velocidad) + (0.35 * defender.agilidad) + (0.25 * defender.rebote_defensivo);
      const atkScore = (0.40 * attacker.velocidad) + (0.35 * attacker.agilidad) + (0.25 * attacker.rebote_ofensivo);
      const delta = defScore - atkScore;
      const recoveryChance = clamp(0.65 + (delta * 0.0055), 0.40, 0.88);
      const defenseWins = Math.random() < recoveryChance;

      let winningTeam = '';
      let recoveredPlayer = '';

      if (defenseWins) {
        winningTeam = team === 'A' ? 'B' : 'A';
        recoveredPlayer = defenderName;
        updateBoxScore(winningTeam, recoveredPlayer, 'stl', 1);
      } else {
        winningTeam = team;
        recoveredPlayer = shooterName;
      }

      simulationState.possession = winningTeam;
      simulationState.activePlayer = recoveredPlayer;
      simulationState.userTurn = (winningTeam === 'A');

      const actionText = defenseWins
        ? `${defenderName} gana el balón suelto tras taponar ${getShotPhrase(shotType)} de ${shooterName}.`
        : `${shooterName} retiene el balón suelto tras intentar ${getShotPhrase(shotType)} y sigue atacando.`;

      const fullMsg = buildOutcomeText({
        successChance: (defenseWins ? recoveryChance : 1 - recoveryChance) * 100,
        failChance: (defenseWins ? 1 - recoveryChance : recoveryChance) * 100,
        actionText,
        outcomeText: `${describeMarcaje(winningTeam, recoveredPlayer)}.`
      });

      // Si el balón suelto lo gana tu equipo (A), pasamos a la jugabilidad en pista
      if (winningTeam === 'A') {
        switchToOffenseAfterDefense(recoveredPlayer, fullMsg, `${cleanPlayerName(defenderName)} tapona a ${cleanPlayerName(shooterName)} y recupera.`);
        return;
      }

      // Si lo gana la CPU (B), emitimos el mensaje UNA SOLA VEZ y continúa el turno
      pushSimulationMessage(fullMsg, defenseWins ? 'warning' : 'info');
      renderSimulationScreen();
      if (!simulationState.matchOver && simulationState.userTurn === false) {
        triggerCpuTurn();
      }
    }

    function resolveRebound(team, shooterName, defenderName, shotType) {
      // team: equipo que tiró y falló
      // defTeam: equipo que defendía el tiro
      const defTeam = team === 'A' ? 'B' : 'A';

      const attacker = getSimulationStats(shooterName);
      const defender = getSimulationStats(defenderName);
      const reboundDef = (0.50 * defender.rebote_defensivo) + (0.30 * defender.fuerza) + (0.20 * defender.agilidad);
      const reboundAtq = (0.50 * attacker.rebote_ofensivo) + (0.30 * attacker.fuerza) + (0.20 * attacker.agilidad);
      const delta = reboundDef - reboundAtq;
      const defChance = clamp(0.72 + (delta * 0.005), 0.48, 0.90);
      const offChance = clamp(1 - defChance, 0.10, 0.45);

      // 1. Balón fuera
      if (Math.random() < 0.04) {
        const receiver = simulationState.teams[defTeam][0];
        simulationState.possession = defTeam;
        simulationState.activePlayer = receiver;
        simulationState.userTurn = (defTeam === 'A');

        const msg = `${receiver} saca de banda tras salir el balón fuera por tiro de ${shooterName}.`;

        if (defTeam === 'A') {
          switchToOffenseAfterDefense(receiver, msg, `${receiver} saca de banda.`, 'out_of_bounds');
          return;
        }

        pushSimulationMessage(msg, 'warning');
        renderSimulationScreen();
        if (!simulationState.matchOver && simulationState.userTurn === false) {
          triggerCpuTurn();
        }
        return;
      }

      // 2. Disputa del rebote
      const defenseWins = Math.random() < defChance;
      let winningTeam = '';
      let reboundPlayer = '';
      let isOffensive = false;

      if (defenseWins) {
        // GANA LA DEFENSA: el rebote es para alguien del equipo defensor
        winningTeam = defTeam;
        isOffensive = false;
        const candidates = simulationState.teams[defTeam] || [];
        reboundPlayer = getWeightedPlayer(candidates, 'def');
        
        updateBoxScore(defTeam, reboundPlayer, 'reb', 1);
        updateBoxScore(defTeam, reboundPlayer, 'dreb', 1);
      } else {
        // GANA EL ATAQUE: rebote ofensivo
        winningTeam = team;
        isOffensive = true;
        const candidates = simulationState.teams[team] || [];
        reboundPlayer = getWeightedPlayer(candidates, 'off');

        updateBoxScore(team, reboundPlayer, 'reb', 1);
        updateBoxScore(team, reboundPlayer, 'oreb', 1);

        // Si la CPU toma rebote ofensivo, dispone de 5 acciones
        if (team === 'B') {
          simulationState.pbpActionsCount = 0;
          simulationState.pbpActionsLimit = 5;
        }
      }

      simulationState.possession = winningTeam;
      simulationState.activePlayer = reboundPlayer;
      simulationState.userTurn = (winningTeam === 'A');

      const tipoRebote = isOffensive ? 'ofensivo' : 'defensivo';
      const actionText = `${reboundPlayer} captura el rebote ${tipoRebote} tras fallo de ${shooterName}.`;

      const fullMsg = buildOutcomeText({
        successChance: (isOffensive ? offChance : defChance) * 100,
        failChance: (isOffensive ? defChance : offChance) * 100,
        actionText,
        outcomeText: `${describeMarcaje(winningTeam, reboundPlayer)}.`
      });

      // SI EL BALÓN ES PARA EL USUARIO (EQUIPO A):
      if (winningTeam === 'A') {
        // Pasamos fullMsg para el feed de texto y actionText limpio para la tarjeta del Canvas
        switchToOffenseAfterDefense(reboundPlayer, fullMsg, `${reboundPlayer} captura el rebote defensivo.`);
        return;
      }

      // SI EL BALÓN SE LO QUEDA LA CPU (EQUIPO B):
      pushSimulationMessage(buildOutcomeText({
        successChance: (isOffensive ? offChance : defChance) * 100,
        failChance: (isOffensive ? defChance : offChance) * 100,
        actionText,
        outcomeText: `${describeMarcaje(winningTeam, reboundPlayer)}.`
      }), isOffensive ? 'warning' : 'info');

      renderSimulationScreen();

      if (!simulationState.matchOver && simulationState.userTurn === false) {
        triggerCpuTurn();
      }
    }

    function getWeightedPlayer(teamPlayers, mode) {
      const weights = teamPlayers.map(name => {
        const stats = getSimulationStats(name);
        const weight = mode === 'def'
          ? (0.50 * stats.rebote_defensivo) + (0.30 * stats.fuerza) + (0.20 * stats.agilidad)
          : (0.50 * stats.rebote_ofensivo) + (0.30 * stats.fuerza) + (0.20 * stats.agilidad);
        return { name, weight };
      });
      const total = weights.reduce((sum, item) => sum + item.weight, 0);
      let cursor = Math.random() * total;
      for (const item of weights) {
        cursor -= item.weight;
        if (cursor <= 0) {
          return item.name;
        }
      }
      return weights[weights.length - 1].name;
    }

    function renderSimulationAccessGate(root) {
      root.innerHTML = `
        <div class="sim-lock-screen">
          <div class="sim-lock-card">
            <div class="sim-lock-icon" aria-hidden="true">&#128274;</div>
            <h2>Simulación bloqueada</h2>
            <p>Necesitas una contraseña para acceder a esta funcionalidad.</p>
            <form class="sim-lock-form" id="sim-access-form">
              <input id="sim-access-password" type="password" autocomplete="off" placeholder="Contraseña" aria-label="Contraseña" required />
              <button type="submit" class="sim-action-button primary">Entrar</button>
            </form>
            <div class="sim-lock-error" role="alert" aria-live="assertive">${escapeHtml(simulationState.accessError)}</div>
          </div>
        </div>
      `;
      document.getElementById('sim-access-form')?.addEventListener('submit', event => {
        event.preventDefault();
        const input = document.getElementById('sim-access-password');
        if (input?.value === SIMULATION_ACCESS_PASSWORD) {
          simulationState.accessGranted = true;
          simulationState.accessError = '';
          renderSimulationScreen();
          return;
        }
        simulationState.accessError = 'Contraseña incorrecta. Inténtalo de nuevo.';
        if (input) {
          input.value = '';
          input.focus();
        }
        renderSimulationAccessGate(root);
      });
      document.getElementById('sim-access-password')?.focus();
    }

    function renderUltimateAuth(root) {
      const hasSupabase = Boolean(supabaseClient);
      root.innerHTML = `<div class="ut-shell"><div class="ut-auth">
        <div class="ut-brand">Ultimate Club</div><h2>Acceso al club</h2>
        <p>${hasSupabase ? 'Inicia sesión para guardar tu plantilla, monedas y récord.' : 'Supabase aún no está configurado. Este acceso usa un perfil local de desarrollo.'}</p>
        <form id="ut-auth-form"><input id="ut-email" type="email" placeholder="Email" autocomplete="email" required><input id="ut-password" type="password" placeholder="Contraseña" autocomplete="current-password" minlength="6" required><div class="ut-auth-actions"><button class="ut-primary" type="submit">Iniciar sesión</button><button type="button" id="ut-register">Crear cuenta</button></div></form>
        ${hasSupabase ? '<button type="button" id="ut-google" style="width:100%;margin-top:8px">Continuar con Google</button>' : ''}
        <div class="ut-error" role="alert">${escapeHtml(clubState.error)}</div>
      </div></div>`;
      root.querySelector('#ut-auth-form')?.addEventListener('submit', event => { event.preventDefault(); signInClub(root.querySelector('#ut-email').value, root.querySelector('#ut-password').value); });
      root.querySelector('#ut-register')?.addEventListener('click', () => signInClub(root.querySelector('#ut-email').value, root.querySelector('#ut-password').value, true));
      root.querySelector('#ut-google')?.addEventListener('click', () => {
        sessionStorage.setItem('basket_target_tab', 'tab-simulacion');
        supabaseClient.auth.signInWithOAuth({ 
          provider: 'google', 
          options: { redirectTo: window.location.origin + window.location.pathname } 
        });
      });
    }

    function renderUltimateWelcome(root) {
      const cards = clubState.welcomeCards.map(cardId => {
        const card = cardById(cardId);
        return `<div class="ut-pack-card"><img src="${cardImage(card)}" alt="Carta de ${escapeHtml(card?.name || 'jugador')}"></div>`;
      }).join('');
      root.innerHTML = `<div class="ut-shell"><div class="ut-welcome"><div class="ut-brand">Ultimate Club</div><h2>Tu sobre inicial</h2><p>Has recibido dos cartas. Pulsa para descubrir tu plantilla.</p><div class="ut-pack" id="ut-pack">${cards}</div><button type="button" class="ut-primary" id="ut-open-pack">Abrir sobre</button></div></div>`;
      root.querySelector('#ut-open-pack')?.addEventListener('click', () => {
        root.querySelector('#ut-pack')?.classList.add('is-open');
        root.querySelector('#ut-open-pack').disabled = true;
        setTimeout(() => {
          clubState.welcomePending = false;
          const identity = clubState.session?.user?.id || clubState.profile?.email;
          if (identity) localStorage.setItem(`basket-starter-seen-${identity}`, '1');
          simulationState.clubView = 'club'; // <-- Llevar a Mi Club para ver las cartas recién conseguidas
          renderSimulationScreen();
        }, 850);
      });
    }

    function renderUltimateHeader() {
      const profile = clubState.profile || {};
      const coins = Number(profile.coins || 0).toLocaleString('es-ES');
      const coinIcon = `<img src="images/moneda.png" alt="🪙" class="ut-coin-img" onerror="this.outerHTML='🪙'">`;
      return `<div class="ut-header"><div class="ut-brand">Ultimate Club</div><div class="ut-status"><span>${escapeHtml(profile.username || profile.email || 'Usuario')}</span><span>${profile.wins || 0} - ${profile.losses || 0}</span><span>${coinIcon} ${coins}</span><button type="button" class="ut-signout" id="ut-signout">Cerrar sesión</button></div></div>`;
    }

    function renderUltimateNav() {
      return `<nav class="ut-nav"><button type="button" class="${simulationState.clubView === 'market' ? 'active' : ''}" data-ut-view="market">Mercado</button><button type="button" class="${simulationState.clubView === 'club' ? 'active' : ''}" data-ut-view="club">Mi club</button><button type="button" class="${simulationState.clubView === 'play' ? 'active' : ''}" data-ut-view="play">Jugar</button></nav>`;
    }

    function renderUltimateCard(card, owned) {
      const canBuy = !owned && Number(clubState.profile?.coins || 0) >= card.price;
      const pricePlain = card.price.toLocaleString('es-ES');
      const priceHtml = `${pricePlain} <img src="images/moneda.png" alt="🪙" class="ut-coin-img">`;
      return `<article class="ut-card" data-ut-card="${card.id}"><img src="${cardImage(card)}" alt="${escapeHtml(card.name)}">${owned ? '<button type="button" disabled>En tu club</button>' : `<button type="button" data-ut-buy="${card.id}" title="${canBuy ? `Fichar por ${pricePlain} monedas` : `Necesitas ${pricePlain} monedas`}" ${canBuy ? '' : 'disabled'}>${priceHtml}</button>`}</article>`;
    }

    function confirmDiscardLineupChanges() {
      if (simulationState.clubView === 'lineup' && simulationState.lineupDirty) {
        const discard = window.confirm('⚠️ Tienes cambios sin guardar en tu alineación. ¿Seguro que quieres salir y descartar los cambios?');
        if (!discard) return false;
        simulationState.lineupDraft = null;
        simulationState.lineupDirty = false;
      }
      return true;
    }

    function bindUltimateCommon(root) {
      root.querySelectorAll('[data-ut-view]').forEach(button => button.addEventListener('click', () => {
        if (!confirmDiscardLineupChanges()) return;
        // Si salimos de la vista 'play' o entramos de nuevo a ella, limpiamos la selección temporal
        if (simulationState.clubView === 'play' || button.dataset.utView === 'play') {
          simulationState.selectedTeamA = [];
          simulationState.selectionFormat = null;
        }
        simulationState.clubView = button.dataset.utView;
        renderSimulationScreen();
      }));
      root.querySelector('#ut-signout')?.addEventListener('click', () => {
        if (!confirmDiscardLineupChanges()) return;
        signOutClub();
      });
      root.querySelectorAll('[data-ut-card]').forEach(card => card.addEventListener('click', event => { if (!event.target.closest('[data-ut-buy]')) showClubCard(card.dataset.utCard); }));
      root.querySelectorAll('[data-ut-buy]').forEach(button => button.addEventListener('click', () => purchaseClubCard(button.dataset.utBuy)));
    }

    function openLineupSwap(slotIndex) {
      const fmt = simulationState.settings.format || '3vs3';
      const coords = PITCH_LINEUP_COORDS[fmt] || PITCH_LINEUP_COORDS['3vs3'];
      const slotInfo = coords[slotIndex] || { role: 'Titular', rec: [] };
      const recommendedPositions = slotInfo.rec || [];

      const owned = clubState.catalog.filter(card => clubState.ownedIds.has(card.id));
      const currentId = simulationState.selectedTeamA[slotIndex];
      const posOrder = { 'BA': 1, 'ES': 2, 'AL': 3, 'AP': 4, 'P': 5 };
      const getPos = name => obtenerPerfil(name).posicion || 'Jugador';

      const recommendedCards = owned
        .filter(card => recommendedPositions.includes(getPos(card.name)))
        .sort((a, b) => (posOrder[getPos(a.name)] || 9) - (posOrder[getPos(b.name)] || 9) || b.overall - a.overall);

      const otherCards = owned
        .filter(card => !recommendedPositions.includes(getPos(card.name)))
        .sort((a, b) => (posOrder[getPos(a.name)] || 9) - (posOrder[getPos(b.name)] || 9) || b.overall - a.overall);

      const renderCardBtn = (card, isRec) => {
        const cardBase = cleanPlayerName(card.id);
        const samePlayerIdx = simulationState.selectedTeamA.findIndex(id => cleanPlayerName(id) === cardBase);
        const pos = getPos(card.name);
        const badge = card.id === currentId
          ? ' · Actual'
          : (samePlayerIdx !== -1 ? ' · En equipo' : '');
        return `
          <button type="button" class="ut-swap-option ${isRec ? 'recommended' : ''}" data-ut-swap-card="${card.id}">
            <img src="${cardImage(card)}" alt="${escapeHtml(cleanPlayerName(card.name))}">
            <span>[${escapeHtml(pos)}] ${escapeHtml(cleanPlayerName(card.name))}${badge}</span>
          </button>
        `;
      };

      const modal = document.createElement('div');
      modal.className = 'ut-swap-backdrop';
      modal.innerHTML = `
        <div class="ut-swap-window">
          <button class="ut-close" type="button" aria-label="Cerrar">×</button>
          <h3>Cambiar jugador · ${escapeHtml(slotInfo.role)}</h3>
          <p>Posición ideal: <strong>${recommendedPositions.join(' / ')}</strong></p>
          ${recommendedCards.length ? `
            <div class="ut-swap-section-title">⭐ Recomendados (${recommendedPositions.join(', ')})</div>
            <div class="ut-swap-options">${recommendedCards.map(c => renderCardBtn(c, true)).join('')}</div>
          ` : ''}
          ${otherCards.length ? `
            <div class="ut-swap-section-title">Resto de tu club (por posición)</div>
            <div class="ut-swap-options">${otherCards.map(c => renderCardBtn(c, false)).join('')}</div>
          ` : ''}
        </div>
      `;
      modal.addEventListener('click', event => {
        if (event.target === modal || event.target.closest('.ut-close')) { modal.remove(); return; }
        const option = event.target.closest('[data-ut-swap-card]');
        if (!option) return;
        const pickedId = option.dataset.utSwapCard;

        if (pickedId === currentId) {
          modal.remove();
          return;
        }

        const pickedBase = cleanPlayerName(pickedId);
        const existingIdx = simulationState.selectedTeamA.findIndex(id => cleanPlayerName(id) === pickedBase);

        // Si el mismo jugador (o su otra versión oro/especial) está en OTRO hueco, intercambiamos puestos
        // PERO solo si el jugador que estamos quitando (currentId) no es otra versión del mismo jugador
        if (existingIdx !== -1 && existingIdx !== slotIndex) {
          if (cleanPlayerName(currentId) !== pickedBase) {
            simulationState.selectedTeamA[existingIdx] = currentId;
          }
        }
        simulationState.selectedTeamA[slotIndex] = pickedId;

        modal.remove();
        renderSimulationScreen();
      });
      document.body.appendChild(modal);
    }

    // Posiciones sobre la pizarra (2400x1792) espaciadas limpiamente para que ninguna carta se pise
    const PITCH_LINEUP_COORDS = {
      '2vs2': [
        { x: 1200, y: 1260, role: 'Exterior', rec: ['BA', 'ES', 'AL'] },
        { x: 760,  y: 780,  role: 'Interior', rec: ['AP', 'P'] }
      ],
      '3vs3': [
        { x: 1200, y: 1280, role: 'Exterior', rec: ['BA', 'ES'] },
        { x: 640,  y: 940,  role: 'Alero',    rec: ['AL', 'ES'] },
        { x: 1760, y: 940,  role: 'Interior', rec: ['AP', 'P'] }
      ],
      '4vs4': [
        { x: 1200, y: 1320, role: 'Base',    rec: ['BA'] },
        { x: 580,  y: 1000, role: 'Escolta', rec: ['ES', 'BA'] },
        { x: 1820, y: 1000, role: 'Alero',   rec: ['AL', 'AP'] },
        { x: 1200, y: 540,  role: 'Pívot',   rec: ['P', 'AP'] }
      ],
      '5vs5': [
        { x: 1200, y: 1340, role: 'BA', rec: ['BA'] },
        { x: 540,  y: 1040, role: 'ES', rec: ['ES'] },
        { x: 1860, y: 1040, role: 'AL', rec: ['AL'] },
        { x: 780,  y: 540,  role: 'AP', rec: ['AP'] },
        { x: 1620, y: 540,  role: 'P',  rec: ['P'] }
      ]
    };

    function getLineupStorageKey() {
      const identity = clubState.session?.user?.id || clubState.profile?.email || 'guest';
      return `basket-club-lineups-${String(identity).toLowerCase()}`;
    }

    function loadSavedLineups(forceReload = false) {
      // No sobreescribir si aún no se han cargado las cartas del club
      if (!clubState.ownedIds || clubState.ownedIds.size === 0) return;

      try {
        // Prioridad 1: Base de datos (profile.lineups) | Prioridad 2: localStorage
        const dbLineups = (clubState.profile?.lineups && typeof clubState.profile.lineups === 'object')
          ? clubState.profile.lineups
          : null;
        const rawLocal = localStorage.getItem(getLineupStorageKey());
        const localLineups = rawLocal ? JSON.parse(rawLocal) : {};
        const source = (dbLineups && Object.keys(dbLineups).length > 0) ? dbLineups : localLineups;

        const owned = [...clubState.ownedIds];
        ['2vs2', '3vs3', '4vs4', '5vs5'].forEach(fmt => {
          const count = parseInt(fmt, 10) || 3;
          const currentMem = clubState.savedLineups[fmt];
          if (!forceReload && Array.isArray(currentMem) && currentMem.length === count && currentMem.every(id => clubState.ownedIds.has(id))) {
            return;
          }

          const savedList = Array.isArray(source[fmt])
            ? source[fmt].filter(id => clubState.ownedIds.has(id))
            : [];

          // Rellenar solo si faltan huecos para completar el formato
          for (const cardId of owned) {
            if (savedList.length >= count) break;
            if (!savedList.includes(cardId)) savedList.push(cardId);
          }
          clubState.savedLineups[fmt] = savedList.slice(0, count);
        });

        // Mantener caché local sincronizada
        localStorage.setItem(getLineupStorageKey(), JSON.stringify(clubState.savedLineups));
      } catch (e) {
        console.warn('Error cargando quintetos:', e);
      }
    }

    async function saveCurrentLineup(format, lineupArray, showFeedback = false) {
      clubState.savedLineups[format] = [...lineupArray];

      // 1. Guardar inmediatamente en localStorage y en el perfil en memoria
      localStorage.setItem(getLineupStorageKey(), JSON.stringify(clubState.savedLineups));
      if (clubState.profile) {
        clubState.profile.lineups = { ...clubState.savedLineups };
      }

      // 2. Si el formato coincide con el seleccionado en Jugar, actualizarlo al instante
      if (simulationState.settings.format === format) {
        simulationState.selectedTeamA = [...lineupArray];
        simulationState.selectionFormat = format;
      }

      // 3. Guardar de forma persistente en Supabase (tabla profiles)
      if (supabaseClient && clubState.session?.user?.id) {
        const { error } = await supabaseClient
          .from('profiles')
          .update({ lineups: clubState.savedLineups })
          .eq('id', clubState.session.user.id);

        if (error) {
          console.error('Error guardando alineación en Supabase:', error.message);
          if (showFeedback) alert(`⚠️ Se guardó en local, pero hubo un error con la base de datos: ${error.message}`);
          return;
        }
      } else {
        saveLocalClub();
      }

      if (showFeedback) {
        alert(`✅ ¡Tu equipo titular para ${format} se ha guardado correctamente!`);
      }
    }

    function openPitchSlotSwap(format, slotIndex) {
      const count = parseInt(format, 10) || 5;
      const coords = PITCH_LINEUP_COORDS[format] || PITCH_LINEUP_COORDS['5vs5'];
      const slotInfo = coords[slotIndex] || { role: 'Jugador', rec: [] };
      const recommendedPositions = slotInfo.rec || [];

      // Usamos el borrador activo (o inicializamos uno desde la alineación guardada)
      const baseLineup = simulationState.lineupDraft?.[format] || clubState.savedLineups[format] || [];
      const currentLineup = [...baseLineup];
      const owned = clubState.catalog.filter(card => clubState.ownedIds.has(card.id));
      const currentId = currentLineup[slotIndex];

      const posOrder = { 'BA': 1, 'ES': 2, 'AL': 3, 'AP': 4, 'P': 5 };
      const getPos = name => obtenerPerfil(name).posicion || 'Jugador';

      const recommendedCards = owned
        .filter(card => recommendedPositions.includes(getPos(card.name)))
        .sort((a, b) => (posOrder[getPos(a.name)] || 9) - (posOrder[getPos(b.name)] || 9) || b.overall - a.overall);

      const otherCards = owned
        .filter(card => !recommendedPositions.includes(getPos(card.name)))
        .sort((a, b) => (posOrder[getPos(a.name)] || 9) - (posOrder[getPos(b.name)] || 9) || b.overall - a.overall);

      const renderCardBtn = (card, isRec) => {
        const cardBase = cleanPlayerName(card.id);
        const samePlayerIdx = currentLineup.findIndex(id => cleanPlayerName(id) === cardBase);
        const pos = getPos(card.name);
        const badge = card.id === currentId
          ? ' · Actual'
          : (samePlayerIdx !== -1 ? ' · En pista' : '');
        return `
          <button type="button" class="ut-swap-option ${isRec ? 'recommended' : ''}" data-pitch-pick="${card.id}">
            <img src="${cardImage(card)}" alt="${escapeHtml(cleanPlayerName(card.name))}">
            <span>[${escapeHtml(pos)}] ${escapeHtml(cleanPlayerName(card.name))}${badge}</span>
          </button>
        `;
      };

      const modal = document.createElement('div');
      modal.className = 'ut-swap-backdrop';
      modal.innerHTML = `
        <div class="ut-swap-window">
          <button class="ut-close" type="button" aria-label="Cerrar">×</button>
          <h3>Puesto: ${escapeHtml(slotInfo.role)} (${format})</h3>
          <p>Posición recomendada: <strong>${recommendedPositions.join(' / ')}</strong>. Haz clic en una carta para asignarla.</p>
          ${recommendedCards.length ? `
            <div class="ut-swap-section-title">⭐ Recomendados para ${escapeHtml(slotInfo.role)} (${recommendedPositions.join(', ')})</div>
            <div class="ut-swap-options">
              ${recommendedCards.map(c => renderCardBtn(c, true)).join('')}
            </div>
          ` : ''}
          ${otherCards.length ? `
            <div class="ut-swap-section-title">Resto de tu club (por posición)</div>
            <div class="ut-swap-options">
              ${otherCards.map(c => renderCardBtn(c, false)).join('')}
            </div>
          ` : ''}
        </div>
      `;

      modal.addEventListener('click', event => {
        if (event.target === modal || event.target.closest('.ut-close')) { modal.remove(); return; }
        const option = event.target.closest('[data-pitch-pick]');
        if (!option) return;
        const pickedId = option.dataset.pitchPick;

        if (pickedId === currentId) {
          modal.remove();
          return;
        }

        const pickedBase = cleanPlayerName(pickedId);
        const existingIndex = currentLineup.findIndex(id => cleanPlayerName(id) === pickedBase);

        // Si el jugador (o su otra carta oro/especial) ya estaba en otra posición de la pizarra, los intercambiamos
        if (existingIndex !== -1 && existingIndex !== slotIndex) {
          if (cleanPlayerName(currentId) !== pickedBase) {
            currentLineup[existingIndex] = currentId;
          }
        }
        currentLineup[slotIndex] = pickedId;

        // Guardamos ÚNICAMENTE en el borrador temporal y marcamos que hay cambios pendientes
        if (!simulationState.lineupDraft) {
          simulationState.lineupDraft = JSON.parse(JSON.stringify(clubState.savedLineups));
        }
        simulationState.lineupDraft[format] = currentLineup.slice(0, count);
        simulationState.lineupDirty = true;

        modal.remove();
        renderSimulationScreen();
      });
      document.body.appendChild(modal);
    }

    function renderSpecialEventCard(cardId) {
      const card = cardById(cardId);
      if (!card) return '';
      const owned = clubState.ownedIds.has(card.id);
      const canBuy = !owned && Number(clubState.profile?.coins || 0) >= card.price;
      const pricePlain = card.price.toLocaleString('es-ES');
      const priceText = `${pricePlain} <img src="images/moneda.png" alt="🪙" class="ut-coin-img">`;
      return `
        <article class="ut-special-card" data-ut-card="${card.id}">
          <img src="${cardImage(card)}" alt="${escapeHtml(card.displayName || card.name)}">
          ${owned
            ? '<button type="button" class="ut-special-buy" disabled>En tu club</button>'
            : `<button type="button" class="ut-special-buy" data-ut-buy="${card.id}" title="${canBuy ? `Fichar por ${pricePlain} monedas` : `Necesitas ${pricePlain} monedas`}" ${canBuy ? '' : 'disabled'}>${priceText}</button>`
          }
        </article>
      `;
    }

    let dailyMarketCountdownInterval = null;

    function getMadridCountdownInfo() {
      const parts = new Intl.DateTimeFormat('en-GB', {
        timeZone: 'Europe/Madrid',
        year: 'numeric', month: '2-digit', day: '2-digit',
        hour: '2-digit', minute: '2-digit', second: '2-digit',
        hour12: false
      }).formatToParts(new Date());
      const get = type => Number(parts.find(p => p.type === type)?.value || 0);
      const pad = n => String(n).padStart(2, '0');
      const madridDate = `${get('year')}-${pad(get('month'))}-${pad(get('day'))}`;
      const elapsed = (get('hour') * 3600) + (get('minute') * 60) + get('second');
      const remaining = Math.max(0, 86400 - elapsed);
      const hh = Math.floor(remaining / 3600);
      const mm = Math.floor((remaining % 3600) / 60);
      const ss = remaining % 60;
      return { madridDate, remaining, formatted: `${pad(hh)}:${pad(mm)}:${pad(ss)}` };
    }

    function ensureDailyMarketTimer() {
      if (dailyMarketCountdownInterval) return;
      dailyMarketCountdownInterval = setInterval(() => {
        const elTimer = document.getElementById('ut-daily-countdown');
        if (!elTimer) return;
        const info = getMadridCountdownInfo();
        elTimer.textContent = info.formatted;
        if (clubState.dailyMarketDate && clubState.dailyMarketDate !== info.madridDate) {
          loadDailyMarket().then(() => {
            if (simulationState.clubView === 'market' && simulationState.marketSubView === 'buy') {
              renderSimulationScreen();
            }
          });
        }
      }, 1000);
    }

    function formatTimeRemaining(isoString) {
      const diffMs = new Date(isoString).getTime() - Date.now();
      if (diffMs <= 0) return 'Expirado';
      const totalMins = Math.floor(diffMs / 60000);
      const days = Math.floor(totalMins / 1440);
      const hours = Math.floor((totalMins % 1440) / 60);
      const mins = totalMins % 60;
      if (days > 0) return `${days}d ${hours}h`;
      if (hours > 0) return `${hours}h ${mins}m`;
      return `${Math.max(1, mins)}m`;
    }

    async function loadDailyMarket() {
      if (supabaseClient && clubState.session) {
        try {
          const { data, error } = await supabaseClient.rpc('get_daily_market');
          if (!error && data && Array.isArray(data.card_ids)) {
            clubState.dailyMarketIds = data.card_ids;
            clubState.dailyMarketDate = data.date || getMadridCountdownInfo().madridDate;
            return;
          }
        } catch (err) {
          console.warn('Error cargando mercado diario:', err);
        }
      }
      // Fallback local si no hay Supabase
      const regular = clubState.catalog.filter(c => !c.isSpecial && !ULTIMATE_SPECIAL_CARDS.some(s => s.id === c.id));
      clubState.dailyMarketIds = regular.slice(0, 4).map(c => c.id);
      clubState.dailyMarketDate = getMadridCountdownInfo().madridDate;
    }

    async function loadTradeHub() {
      if (!supabaseClient || !clubState.session) return;
      try {
        clubState.tradeLoading = true;
        const { data, error } = await supabaseClient.rpc('get_trade_hub');
        if (!error && data) {
          clubState.tradeHub = {
            listings: data.listings || [],
            my_listings: data.my_listings || [],
            incoming_offers: data.incoming_offers || [],
            outgoing_offers: data.outgoing_offers || []
          };
        }
      } catch (err) {
        console.warn('Error cargando intercambios:', err);
      } finally {
        clubState.tradeLoading = false;
      }
    }

    function countPendingTradeActions() {
      const hub = clubState.tradeHub || {};
      const incomingAction = (hub.incoming_offers || []).filter(o => o.status === 'pending_seller').length;
      const outgoingAction = (hub.outgoing_offers || []).filter(o => o.status === 'pending_buyer').length;
      return incomingAction + outgoingAction;
    }

    function openCreateListingModal() {
      const hub = clubState.tradeHub || {};
      const myActiveListings = hub.my_listings || [];
      if (myActiveListings.length >= 3) {
        alert('Ya tienes el máximo de 3 intercambios activos a la vez.');
        return;
      }
      const alreadyListedIds = new Set(myActiveListings.map(l => l.card_id));
      const availableCards = clubState.catalog
        .filter(c => clubState.ownedIds.has(c.id) && !alreadyListedIds.has(c.id))
        .sort((a, b) => (b.overall - a.overall) || cleanPlayerName(a.name).localeCompare(cleanPlayerName(b.name)));

      if (!availableCards.length) {
        alert('No tienes más cartas disponibles para publicar.');
        return;
      }

      const getLockHoursLeft = cardId => {
        const acq = clubState.ownedAcquiredAt?.[cardId];
        if (!acq) return 0;
        const diffMs = (new Date(acq).getTime() + 48 * 3600000) - Date.now();
        return diffMs > 0 ? Math.ceil(diffMs / 3600000) : 0;
      };

      const firstUnlocked = availableCards.find(c => getLockHoursLeft(c.id) === 0);
      let selectedCardId = firstUnlocked ? firstUnlocked.id : null;

      const modal = document.createElement('div');
      modal.className = 'ut-swap-backdrop';
      modal.innerHTML = `
        <div class="ut-swap-window">
          <button class="ut-close" type="button" aria-label="Cerrar">×</button>
          <h3>Plantear intercambio</h3>
          <p>Elige 1 carta de tu club (${myActiveListings.length}/3 publicaciones activas) y cuánto tiempo estará en el mercado.</p>

          <div class="ut-trade-pick-grid" id="ut-list-pick-grid">
            ${availableCards.map(c => {
              const lockH = getLockHoursLeft(c.id);
              const isLocked = lockH > 0;
              return `
                <div class="ut-trade-pick ${c.id === selectedCardId ? 'selected' : ''}" ${isLocked ? `style="opacity:.45; cursor:not-allowed;" title="Bloqueada: disponible en ${lockH}h"` : `data-pick-card="${c.id}"`}>
                  <img src="${cardImage(c)}" alt="${escapeHtml(c.name)}">
                  <span>${isLocked ? `🔒 ${lockH}h · ` : ''}${escapeHtml(cleanPlayerName(c.name))}${c.isSpecial ? ' ✨' : ''} (${c.overall})</span>
                </div>
              `;
            }).join('')}
          </div>

          <div class="ut-trade-form-row">
            <label for="ut-list-duration">Duración en el mercado</label>
            <select id="ut-list-duration">
              <option value="24">24 horas</option>
              <option value="72" selected>3 días</option>
              <option value="168">1 semana</option>
            </select>
            <div class="ut-trade-hint">Si alguien negocia cuando queden menos de 24h, el plazo se alargará automáticamente 24h.</div>
          </div>

          <div class="ut-error" id="ut-list-error" style="margin-top:8px;"></div>
          <div class="ut-offer-actions" style="margin-top:12px;">
            <button type="button" class="sim-action-button" id="ut-list-cancel">Cancelar</button>
            <button type="button" class="ut-primary sim-action-button" id="ut-list-submit" ${selectedCardId ? '' : 'disabled'}>Publicar carta</button>
          </div>
        </div>
      `;

      modal.addEventListener('click', event => {
        if (event.target === modal || event.target.closest('.ut-close') || event.target.closest('#ut-list-cancel')) {
          modal.remove();
          return;
        }
        const pick = event.target.closest('[data-pick-card]');
        if (pick) {
          selectedCardId = pick.dataset.pickCard;
          modal.querySelectorAll('[data-pick-card]').forEach(el => el.classList.toggle('selected', el.dataset.pickCard === selectedCardId));
        }
      });

      modal.querySelector('#ut-list-submit')?.addEventListener('click', async event => {
        const btn = event.currentTarget;
        const errEl = modal.querySelector('#ut-list-error');
        const duration = Number(modal.querySelector('#ut-list-duration')?.value || 72);
        btn.disabled = true;
        errEl.textContent = '';
        try {
          const { error } = await supabaseClient.rpc('create_trade_listing', {
            p_card_id: selectedCardId,
            p_duration_hours: duration
          });
          if (error) throw error;
          modal.remove();
          simulationState.tradeSubView = 'my';
          await loadTradeHub();
          renderSimulationScreen();
        } catch (err) {
          errEl.textContent = err.message || 'No se pudo publicar el intercambio.';
          btn.disabled = false;
        }
      });

      document.body.appendChild(modal);
    }

    async function openMakeOfferModal(listing) {
      const targetCard = cardById(listing.card_id);
      if (!targetCard) return;

      const { data: eligibleIds, error: candError } = await supabaseClient.rpc('get_offer_candidates', {
        p_listing_id: listing.id
      });
      if (candError) {
        alert(candError.message);
        return;
      }

      const eligibleCards = (eligibleIds || [])
        .map(id => cardById(id))
        .filter(Boolean)
        .sort((a, b) => (b.overall - a.overall) || cleanPlayerName(a.name).localeCompare(cleanPlayerName(b.name)));

      const myCoins = Number(clubState.profile?.coins || 0);
      const minMarketPrice = Number(targetCard.price || 0);
      const sellerNeedsCard = Number(listing.seller_card_count || 0) <= 2;

      let selectedCardId = sellerNeedsCard && eligibleCards.length ? eligibleCards[0].id : null;

      const modal = document.createElement('div');
      modal.className = 'ut-swap-backdrop';
      modal.innerHTML = `
        <div class="ut-swap-window">
          <button class="ut-close" type="button" aria-label="Cerrar">×</button>
          <h3>Negociar por ${escapeHtml(cleanPlayerName(targetCard.name))}${targetCard.isSpecial ? ' ✨' : ''}</h3>
          <p>Propietario: <strong>${escapeHtml(listing.seller_name)}</strong> · Valor de mercado: <strong style="color:#d9ff8d">${minMarketPrice.toLocaleString('es-ES')}</strong> monedas</p>

          <div class="ut-trade-form-row">
            <label>1. Carta a ofrecer (opcional · pulsa de nuevo para quitarla)</label>
            ${sellerNeedsCard ? '<div class="ut-trade-hint warn">Este club solo tiene 2 cartas: es obligatorio incluir una carta en la oferta.</div>' : ''}
            ${eligibleCards.length ? `
              <div class="ut-trade-pick-grid">
                ${eligibleCards.map(c => `
                  <div class="ut-trade-pick ${c.id === selectedCardId ? 'selected' : ''}" data-offer-card="${c.id}">
                    <img src="${cardImage(c)}" alt="${escapeHtml(c.name)}">
                    <span>${escapeHtml(cleanPlayerName(c.name))}${c.isSpecial ? ' ✨' : ''} (${c.overall})</span>
                  </div>
                `).join('')}
              </div>
            ` : '<div class="ut-trade-hint warn">No tienes cartas que el vendedor no tenga ya. Solo puedes ofertar con monedas.</div>'}
          </div>

          <div class="ut-trade-form-row">
            <label for="ut-offer-coins">2. Monedas (tu saldo: ${myCoins.toLocaleString('es-ES')})</label>
            <input type="number" id="ut-offer-coins" min="0" max="${myCoins}" step="50" value="${selectedCardId ? 0 : Math.min(minMarketPrice, myCoins)}">
            <div class="ut-trade-hint" id="ut-offer-coins-hint"></div>
          </div>

          <div class="ut-error" id="ut-offer-error" style="margin-top:8px;"></div>
          <div class="ut-offer-actions" style="margin-top:12px;">
            <button type="button" class="sim-action-button" id="ut-offer-cancel">Cancelar</button>
            <button type="button" class="ut-primary sim-action-button" id="ut-offer-submit">Enviar oferta</button>
          </div>
        </div>
      `;

      const coinsInput = modal.querySelector('#ut-offer-coins');
      const hintEl = modal.querySelector('#ut-offer-coins-hint');
      const updateHint = () => {
        if (selectedCardId) {
          const picked = cardById(selectedCardId);
          hintEl.textContent = `Ofreces a ${cleanPlayerName(picked?.name)} + monedas extra opcionales (desde 0).`;
          coinsInput.min = '0';
        } else {
          hintEl.textContent = `Oferta de solo monedas: mínimo ${minMarketPrice.toLocaleString('es-ES')} monedas (precio de mercado).`;
          coinsInput.min = String(minMarketPrice);
          if (Number(coinsInput.value || 0) < minMarketPrice) coinsInput.value = String(minMarketPrice);
        }
      };
      updateHint();

      modal.addEventListener('click', event => {
        if (event.target === modal || event.target.closest('.ut-close') || event.target.closest('#ut-offer-cancel')) {
          modal.remove();
          return;
        }
        const pick = event.target.closest('[data-offer-card]');
        if (pick) {
          const clickedId = pick.dataset.offerCard;
          if (selectedCardId === clickedId) {
            if (!sellerNeedsCard) selectedCardId = null;
          } else {
            selectedCardId = clickedId;
          }
          modal.querySelectorAll('[data-offer-card]').forEach(el => el.classList.toggle('selected', el.dataset.offerCard === selectedCardId));
          if (selectedCardId && Number(coinsInput.value) === minMarketPrice) coinsInput.value = '0';
          updateHint();
        }
      });

      modal.querySelector('#ut-offer-submit')?.addEventListener('click', async event => {
        const btn = event.currentTarget;
        const errEl = modal.querySelector('#ut-offer-error');
        const coins = Math.max(0, Math.floor(Number(coinsInput.value || 0)));
        errEl.textContent = '';

        if (coins > myCoins) { errEl.textContent = 'No tienes suficientes monedas.'; return; }
        if (!selectedCardId && sellerNeedsCard) { errEl.textContent = 'Debes incluir una carta porque el vendedor solo tiene 2 cartas.'; return; }
        if (!selectedCardId && coins < minMarketPrice) { errEl.textContent = `Sin carta, el mínimo son ${minMarketPrice.toLocaleString('es-ES')} monedas.`; return; }

        btn.disabled = true;
        try {
          const { error } = await supabaseClient.rpc('create_trade_offer', {
            p_listing_id: listing.id,
            p_offered_card_id: selectedCardId,
            p_offered_coins: coins
          });
          if (error) throw error;
          modal.remove();
          simulationState.tradeSubView = 'my';
          await loadTradeHub();
          renderSimulationScreen();
        } catch (err) {
          errEl.textContent = err.message || 'No se pudo enviar la oferta.';
          btn.disabled = false;
        }
      });

      document.body.appendChild(modal);
    }

    async function openCounterOfferModal(offer) {
      const sellerCard = cardById(offer.seller_card_id);
      if (!sellerCard) return;

      const { data: buyerCardIds, error: candError } = await supabaseClient.rpc('get_counter_candidates', {
        p_offer_id: offer.id
      });
      if (candError) {
        alert(candError.message);
        return;
      }

      const buyerCards = (buyerCardIds || [])
        .map(id => cardById(id))
        .filter(Boolean)
        .sort((a, b) => (b.overall - a.overall) || cleanPlayerName(a.name).localeCompare(cleanPlayerName(b.name)));

      const minMarketPrice = Number(sellerCard.price || 0);
      const sellerHasOnlyTwo = clubState.ownedIds.size <= 2;
      let selectedCardId = offer.offered_card_id || (sellerHasOnlyTwo && buyerCards.length ? buyerCards[0].id : null);

      const modal = document.createElement('div');
      modal.className = 'ut-swap-backdrop';
      modal.innerHTML = `
        <div class="ut-swap-window">
          <button class="ut-close" type="button" aria-label="Cerrar">×</button>
          <h3>Contraofertar a ${escapeHtml(offer.buyer_name)}</h3>
          <p>Por tu <strong>${escapeHtml(cleanPlayerName(sellerCard.name))}</strong> · Oferta inicial: <strong>${offer.offered_card_id ? cleanPlayerName(cardById(offer.offered_card_id)?.name) : 'Sin carta'}</strong> + <strong style="color:#d9ff8d">${Number(offer.offered_coins || 0).toLocaleString('es-ES')}</strong> monedas.</p>

          <div class="ut-trade-form-row">
            <label>1. Carta que pides de su club (pulsa de nuevo para pedir solo monedas)</label>
            ${sellerHasOnlyTwo ? '<div class="ut-trade-hint warn">Tienes 2 cartas en tu club: debes incluir una carta en la contraoferta.</div>' : ''}
            ${buyerCards.length ? `
              <div class="ut-trade-pick-grid">
                ${buyerCards.map(c => `
                  <div class="ut-trade-pick ${c.id === selectedCardId ? 'selected' : ''}" data-counter-card="${c.id}">
                    <img src="${cardImage(c)}" alt="${escapeHtml(c.name)}">
                    <span>${escapeHtml(cleanPlayerName(c.name))}${c.isSpecial ? ' ✨' : ''} (${c.overall})</span>
                  </div>
                `).join('')}
              </div>
            ` : '<div class="ut-trade-hint">El comprador no tiene otras cartas que te falten. Puedes subir las monedas.</div>'}
          </div>

          <div class="ut-trade-form-row">
            <label for="ut-counter-coins">2. Monedas que pides</label>
            <input type="number" id="ut-counter-coins" min="0" step="50" value="${Number(offer.offered_coins || 0) + 100}">
            <div class="ut-trade-hint" id="ut-counter-hint"></div>
          </div>

          <div class="ut-error" id="ut-counter-error" style="margin-top:8px;"></div>
          <div class="ut-offer-actions" style="margin-top:12px;">
            <button type="button" class="sim-action-button" id="ut-counter-cancel">Cancelar</button>
            <button type="button" class="ut-btn-counter" id="ut-counter-submit">Enviar contraoferta</button>
          </div>
        </div>
      `;

      const coinsInput = modal.querySelector('#ut-counter-coins');
      const hintEl = modal.querySelector('#ut-counter-hint');

      const updateHint = () => {
        const sameCard = (selectedCardId || '') === (offer.offered_card_id || '');
        if (!selectedCardId) {
          const minCoins = sameCard ? Math.max(minMarketPrice, Number(offer.offered_coins || 0) + 1) : minMarketPrice;
          hintEl.textContent = `Solo monedas: mínimo ${minCoins.toLocaleString('es-ES')} monedas.`;
          coinsInput.min = String(minCoins);
          if (Number(coinsInput.value || 0) < minCoins) coinsInput.value = String(minCoins);
        } else if (sameCard) {
          const minCoins = Number(offer.offered_coins || 0) + 1;
          hintEl.textContent = `Misma carta ofrecida: solo puedes pedir más monedas (mínimo ${minCoins.toLocaleString('es-ES')}).`;
          coinsInput.min = String(minCoins);
          if (Number(coinsInput.value || 0) < minCoins) coinsInput.value = String(minCoins);
        } else {
          hintEl.textContent = `Has cambiado de carta: puedes bajar, igualar o subir las monedas libremente (desde 0).`;
          coinsInput.min = '0';
        }
      };
      updateHint();

      modal.addEventListener('click', event => {
        if (event.target === modal || event.target.closest('.ut-close') || event.target.closest('#ut-counter-cancel')) {
          modal.remove();
          return;
        }
        const pick = event.target.closest('[data-counter-card]');
        if (pick) {
          const clickedId = pick.dataset.counterCard;
          if (selectedCardId === clickedId) {
            if (!sellerHasOnlyTwo) selectedCardId = null;
          } else {
            selectedCardId = clickedId;
          }
          modal.querySelectorAll('[data-counter-card]').forEach(el => el.classList.toggle('selected', el.dataset.counterCard === selectedCardId));
          updateHint();
        }
      });

      modal.querySelector('#ut-counter-submit')?.addEventListener('click', async event => {
        const btn = event.currentTarget;
        const errEl = modal.querySelector('#ut-counter-error');
        const coins = Math.max(0, Math.floor(Number(coinsInput.value || 0)));
        const sameCard = (selectedCardId || '') === (offer.offered_card_id || '');
        errEl.textContent = '';

        if (!selectedCardId && sellerHasOnlyTwo) { errEl.textContent = 'Debes pedir una carta porque solo tienes 2 cartas.'; return; }
        if (!selectedCardId && coins < minMarketPrice) { errEl.textContent = `Si pides solo monedas, el mínimo son ${minMarketPrice.toLocaleString('es-ES')}.`; return; }
        if (sameCard && coins <= Number(offer.offered_coins || 0)) { errEl.textContent = 'Con la misma carta debes pedir más monedas.'; return; }

        btn.disabled = true;
        try {
          const { error } = await supabaseClient.rpc('counter_trade_offer', {
            p_offer_id: offer.id,
            p_counter_card_id: selectedCardId,
            p_counter_coins: coins
          });
          if (error) throw error;
          modal.remove();
          await loadTradeHub();
          renderSimulationScreen();
        } catch (err) {
          errEl.textContent = err.message || 'No se pudo enviar la contraoferta.';
          btn.disabled = false;
        }
      });

      document.body.appendChild(modal);
    }

    function renderOfferRowHtml(offer, role) {
      const sellerCard = cardById(offer.seller_card_id);
      const isCountered = offer.status === 'pending_buyer' || (offer.counter_coins !== null && offer.counter_coins !== undefined);
      const shownCardId = isCountered ? offer.counter_card_id : offer.offered_card_id;
      const shownCoins = isCountered ? Number(offer.counter_coins || 0) : Number(offer.offered_coins || 0);
      const shownCard = shownCardId ? cardById(shownCardId) : null;
      const coinIcon = `<img src="images/moneda.png" alt="🪙" class="ut-coin-img">`;

      const statusMeta = {
        pending_seller: { label: role === 'incoming' ? 'Te han ofertado' : 'Esperando respuesta', cls: 'pending' },
        pending_buyer: { label: role === 'outgoing' ? 'Contraoferta recibida' : 'Contraoferta enviada', cls: 'pending' },
        accepted: { label: 'Intercambio completado', cls: 'accepted' },
        declined: { label: 'Declinada', cls: 'declined' },
        cancelled: { label: 'Cancelada', cls: 'declined' },
        expired: { label: 'Expirada', cls: 'declined' }
      }[offer.status] || { label: offer.status, cls: 'pending' };

      const needsMyAction = (role === 'incoming' && offer.status === 'pending_seller') || (role === 'outgoing' && offer.status === 'pending_buyer');
      const isFinished = !offer.status.startsWith('pending');

      let actionsHtml = '';
      if (role === 'incoming' && offer.status === 'pending_seller') {
        actionsHtml = `
          <div class="ut-offer-actions">
            <button type="button" class="ut-btn-accept" data-trade-accept="${offer.id}">Aceptar</button>
            <button type="button" class="ut-btn-counter" data-trade-counter="${offer.id}">Contraofertar</button>
            <button type="button" class="ut-btn-decline" data-trade-decline="${offer.id}">Declinar</button>
          </div>
        `;
      } else if (role === 'outgoing' && offer.status === 'pending_buyer') {
        actionsHtml = `
          <div class="ut-offer-actions">
            <button type="button" class="ut-btn-accept" data-trade-accept="${offer.id}">Aceptar contraoferta</button>
            <button type="button" class="ut-btn-decline" data-trade-decline="${offer.id}">Declinar</button>
          </div>
        `;
      } else if (role === 'outgoing' && offer.status === 'pending_seller') {
        actionsHtml = `
          <div class="ut-offer-actions">
            <button type="button" class="sim-action-button" data-trade-decline="${offer.id}">Retirar oferta</button>
          </div>
        `;
      }

      return `
        <div class="ut-offer-card ${needsMyAction ? 'needs-action' : ''}">
          <div class="ut-offer-head">
            <div>
              ${role === 'incoming'
                ? `Oferta de <strong>${escapeHtml(offer.buyer_name)}</strong>`
                : `Negociación con <strong>${escapeHtml(offer.seller_name)}</strong>`}
              ${offer.status.startsWith('pending') ? ` · ⏱ ${formatTimeRemaining(offer.listing_expires_at)}` : ''}
            </div>
            <div style="display:flex; align-items:center; gap:8px;">
              <span class="ut-offer-status ${statusMeta.cls}">${statusMeta.label}</span>
              ${isFinished ? `<button type="button" class="sim-action-button" style="padding:2px 7px; font-size:11px; line-height:1.2;" data-trade-dismiss="${offer.id}" title="Ocultar del historial">×</button>` : ''}
            </div>
          </div>

          <div class="ut-offer-body">
            <div class="ut-offer-side">
              ${sellerCard ? `<img src="${cardImage(sellerCard)}" alt="${escapeHtml(sellerCard.name)}" data-ut-card="${sellerCard.id}">` : ''}
              <div class="ut-offer-side-info">
                <div class="ut-offer-side-label">${role === 'incoming' ? 'Tu carta' : 'Carta solicitada'}</div>
                <div class="ut-offer-side-name">${escapeHtml(cleanPlayerName(sellerCard?.name || offer.seller_card_id))}${sellerCard?.isSpecial ? ' ✨' : ''}</div>
              </div>
            </div>

            <div class="ut-offer-arrow">⇄</div>

            <div class="ut-offer-side">
              ${shownCard ? `<img src="${cardImage(shownCard)}" alt="${escapeHtml(shownCard.name)}" data-ut-card="${shownCard.id}">` : ''}
              <div class="ut-offer-side-info">
                <div class="ut-offer-side-label">${isCountered ? 'Contraoferta' : (role === 'incoming' ? 'Te ofrece' : 'Ofreces')}</div>
                <div class="ut-offer-side-name">${shownCard ? `${escapeHtml(cleanPlayerName(shownCard.name))}${shownCard.isSpecial ? ' ✨' : ''}` : 'Solo monedas'}</div>
                ${shownCoins > 0 ? `<div class="ut-offer-coins-pill">${coinIcon} ${shownCoins.toLocaleString('es-ES')}</div>` : ''}
              </div>
            </div>
          </div>

          ${actionsHtml}
        </div>
      `;
    }

    function renderUltimateMarketContent() {
      const subView = simulationState.marketSubView || 'buy';
      const pendingBadgeCount = countPendingTradeActions();
      const pendingBadge = pendingBadgeCount > 0 ? `<span class="ut-badge-count">${pendingBadgeCount}</span>` : '';

      const tabsHtml = `
        <div class="ut-market-tabs" role="tablist">
          <button type="button" class="ut-market-tab ${subView === 'buy' ? 'active' : ''}" data-market-sub="buy">Compras</button>
          <button type="button" class="ut-market-tab ${subView === 'trades' ? 'active' : ''}" data-market-sub="trades">Intercambios ${pendingBadge}</button>
        </div>
      `;

      let bodyHtml = '';

      if (subView === 'buy') {
        ensureDailyMarketTimer();
        const countdown = getMadridCountdownInfo().formatted;
        const dailyCards = (clubState.dailyMarketIds || []).map(id => cardById(id)).filter(Boolean);

        const cardsHtml = dailyCards.length ? dailyCards.map(card => {
          const owned = clubState.ownedIds.has(card.id);
          const canBuy = !owned && Number(clubState.profile?.coins || 0) >= card.price;
          const pricePlain = Number(card.price || 0).toLocaleString('es-ES');
          const priceHtml = `${pricePlain} <img src="images/moneda.png" alt="🪙" class="ut-coin-img">`;
          const tier = card.overall >= 75 ? 'gold' : card.overall >= 65 ? 'silver' : 'bronze';
          const tierLabel = tier === 'gold' ? 'Oro' : tier === 'silver' ? 'Plata' : 'Bronce';

          return `
            <article class="ut-daily-card tier-${tier}" data-ut-card="${card.id}">
              <span class="ut-daily-tier-tag">${tierLabel}</span>
              <img src="${cardImage(card)}" alt="${escapeHtml(card.name)}">
              ${owned
                ? '<button type="button" disabled>En tu club</button>'
                : `<button type="button" class="${canBuy ? 'ut-primary' : ''}" data-ut-buy="${card.id}" ${canBuy ? '' : 'disabled'}>${priceHtml}</button>`}
            </article>
          `;
        }).join('') : '<div class="ut-empty">Cargando el mercado diario...</div>';

        bodyHtml = `
          <div class="ut-title-row" style="flex-wrap:wrap; align-items:center;">
            <div>
              <h2>Compras del día</h2>
              <p>Estas son las 4 cartas disponibles para comprar hoy.</p>
            </div>
            <div class="ut-daily-timer">⏱ Se actualiza en <strong id="ut-daily-countdown">${countdown}</strong></div>
          </div>
          <div class="ut-daily-grid">${cardsHtml}</div>
        `;
      } else {
        const tradeTab = simulationState.tradeSubView || 'explore';
        const hub = clubState.tradeHub || { listings: [], my_listings: [], incoming_offers: [], outgoing_offers: [] };
        const myListings = hub.my_listings || [];
        const marketListings = hub.listings || [];
        const incoming = hub.incoming_offers || [];
        const outgoing = hub.outgoing_offers || [];

        let tradeBody = '';

        if (tradeTab === 'explore') {
          const cardsHtml = marketListings.length ? marketListings.map(item => {
            const card = cardById(item.card_id);
            if (!card) return '';
            const iAlreadyOwn = clubState.ownedIds.has(card.id);
            const btnDisabled = iAlreadyOwn || item.has_my_open_offer;
            const btnLabel = iAlreadyOwn ? 'Ya la tienes' : (item.has_my_open_offer ? 'Oferta enviada' : 'Negociar');
            return `
              <div class="ut-trade-card">
                <div class="ut-trade-card-head">
                  <strong>${escapeHtml(item.seller_name)}</strong>
                  <span>⏱ ${formatTimeRemaining(item.expires_at)}</span>
                </div>
                <img class="ut-trade-card-img" src="${cardImage(card)}" alt="${escapeHtml(card.name)}" data-ut-card="${card.id}">
                <div class="ut-trade-card-meta">
                  <span>Valor mercado</span>
                  <strong>${Number(card.price || 0).toLocaleString('es-ES')} <img src="images/moneda.png" alt="🪙" class="ut-coin-img"></strong>
                </div>
                <button type="button" class="${btnDisabled ? 'sim-action-button' : 'ut-primary sim-action-button'}" data-trade-offer="${item.id}" ${btnDisabled ? 'disabled' : ''}>${btnLabel}</button>
              </div>
            `;
          }).join('') : '<div class="ut-empty">No hay cartas de otros usuarios en intercambio ahora mismo.</div>';

          tradeBody = `<div class="ut-trade-grid">${cardsHtml}</div>`;
        } else {
          const myListingsHtml = myListings.length ? `
            <div class="ut-trade-grid">
              ${myListings.map(item => {
                const card = cardById(item.card_id);
                if (!card) return '';
                return `
                  <div class="ut-trade-card">
                    <div class="ut-trade-card-head">
                      <strong>Tu publicación</strong>
                      <span>⏱ ${formatTimeRemaining(item.expires_at)}</span>
                    </div>
                    <img class="ut-trade-card-img" src="${cardImage(card)}" alt="${escapeHtml(card.name)}" data-ut-card="${card.id}">
                    <div class="ut-trade-card-meta">
                      <span>Ofertas activas</span>
                      <strong>${item.open_offers_count || 0}</strong>
                    </div>
                    <button type="button" class="sim-action-button" data-trade-cancel-listing="${item.id}">Retirar carta</button>
                  </div>
                `;
              }).join('')}
            </div>
          ` : '<div class="ut-empty">No tienes ninguna carta publicada. Pulsa "+ Plantear intercambio" para poner una.</div>';

          const incomingHtml = incoming.length
            ? `<div class="ut-offer-list">${incoming.map(o => renderOfferRowHtml(o, 'incoming')).join('')}</div>`
            : '<div class="ut-empty">Aún no has recibido ofertas por tus cartas.</div>';

          const outgoingHtml = outgoing.length
            ? `<div class="ut-offer-list">${outgoing.map(o => renderOfferRowHtml(o, 'outgoing')).join('')}</div>`
            : '<div class="ut-empty">No has enviado ninguna oferta todavía.</div>';

          const incomingFinished = incoming.filter(o => !o.status.startsWith('pending')).length;
          const outgoingFinished = outgoing.filter(o => !o.status.startsWith('pending')).length;

          tradeBody = `
            <div class="ut-trade-section-title" style="justify-content:space-between;">
              <span>Ofertas recibidas (${incoming.filter(o => o.status === 'pending_seller').length} pendientes)</span>
              ${incomingFinished > 0 ? `<button type="button" class="sim-action-button" style="padding:4px 10px; font-size:11px;" data-trade-clear="incoming">Limpiar historial (${incomingFinished})</button>` : ''}
            </div>
            ${incomingHtml}

            <div class="ut-trade-section-title" style="justify-content:space-between;">
              <span>Mis ofertas enviadas y contraofertas (${outgoing.filter(o => o.status === 'pending_buyer').length} por responder)</span>
              ${outgoingFinished > 0 ? `<button type="button" class="sim-action-button" style="padding:4px 10px; font-size:11px;" data-trade-clear="outgoing">Limpiar historial (${outgoingFinished})</button>` : ''}
            </div>
            ${outgoingHtml}

            <div class="ut-trade-section-title">Mis publicaciones activas (${myListings.length}/3)</div>
            ${myListingsHtml}
          `;
        }

        bodyHtml = `
          <div class="ut-trade-bar">
            <div class="ut-trade-subtabs">
              <button type="button" class="ut-trade-subtab ${tradeTab === 'explore' ? 'active' : ''}" data-trade-sub="explore">Negociar (${marketListings.length})</button>
              <button type="button" class="ut-trade-subtab ${tradeTab === 'my' ? 'active' : ''}" data-trade-sub="my">Mis negociaciones ${pendingBadge}</button>
            </div>
            <div style="display:flex; gap:8px; flex-wrap:wrap;">
              <button type="button" class="sim-action-button" id="ut-trade-refresh" title="Actualizar ofertas">🔄</button>
              <button type="button" class="ut-primary sim-action-button" id="ut-trade-create">+ Plantear intercambio</button>
            </div>
          </div>
          ${tradeBody}
        `;
      }

      return `
        <div class="ut-market-wrap">
          ${tabsHtml}
          ${bodyHtml}
          <button type="button" class="ut-events-fab" id="ut-open-events">✨ Eventos especiales</button>
        </div>
      `;
    }

    function bindUltimateMarketEvents(root) {
      root.querySelectorAll('[data-market-sub]').forEach(btn => {
        btn.addEventListener('click', async () => {
          simulationState.marketSubView = btn.dataset.marketSub;
          if (simulationState.marketSubView === 'trades') await loadTradeHub();
          else await loadDailyMarket();
          renderSimulationScreen();
        });
      root.querySelectorAll('[data-trade-clear]').forEach(btn => {
        btn.addEventListener('click', async () => {
          btn.disabled = true;
          const { error } = await supabaseClient.rpc('clear_trade_offers', { p_scope: btn.dataset.tradeClear });
          if (error) { alert(error.message); btn.disabled = false; return; }
          await loadTradeHub();
          renderSimulationScreen();
        });
      });

      root.querySelectorAll('[data-trade-dismiss]').forEach(btn => {
        btn.addEventListener('click', async () => {
          btn.disabled = true;
          const { error } = await supabaseClient.rpc('clear_trade_offers', { p_offer_id: btn.dataset.tradeDismiss });
          if (error) { alert(error.message); btn.disabled = false; return; }
          await loadTradeHub();
          renderSimulationScreen();
        });
      });
    });

      root.querySelectorAll('[data-trade-sub]').forEach(btn => {
        btn.addEventListener('click', async () => {
          simulationState.tradeSubView = btn.dataset.tradeSub;
          await loadTradeHub();
          renderSimulationScreen();
        });
      });

      root.querySelector('#ut-trade-refresh')?.addEventListener('click', async () => {
        await loadTradeHub();
        renderSimulationScreen();
      });

      root.querySelector('#ut-trade-create')?.addEventListener('click', openCreateListingModal);

      root.querySelectorAll('[data-trade-offer]').forEach(btn => {
        btn.addEventListener('click', () => {
          const listing = (clubState.tradeHub?.listings || []).find(l => l.id === btn.dataset.tradeOffer);
          if (listing) openMakeOfferModal(listing);
        });
      });

      root.querySelectorAll('[data-trade-cancel-listing]').forEach(btn => {
        btn.addEventListener('click', async () => {
          if (!window.confirm('¿Seguro que quieres retirar esta carta del mercado de intercambios?')) return;
          const { error } = await supabaseClient.rpc('cancel_trade_listing', { p_listing_id: btn.dataset.tradeCancelListing });
          if (error) { alert(error.message); return; }
          await loadTradeHub();
          renderSimulationScreen();
        });
      });

      root.querySelectorAll('[data-trade-accept]').forEach(btn => {
        btn.addEventListener('click', async () => {
          if (!window.confirm('¿Confirmas este intercambio? Las cartas y monedas se transferirán al instante.')) return;
          btn.disabled = true;
          const { error } = await supabaseClient.rpc('accept_trade_offer', { p_offer_id: btn.dataset.tradeAccept });
          if (error) { alert(error.message); btn.disabled = false; return; }
          await loadClubData();
          renderSimulationScreen();
        });
      });

      root.querySelectorAll('[data-trade-counter]').forEach(btn => {
        btn.addEventListener('click', () => {
          const offer = (clubState.tradeHub?.incoming_offers || []).find(o => o.id === btn.dataset.tradeCounter);
          if (offer) openCounterOfferModal(offer);
        });
      });

      root.querySelectorAll('[data-trade-decline]').forEach(btn => {
        btn.addEventListener('click', async () => {
          if (!window.confirm('¿Seguro que quieres cancelar esta negociación?')) return;
          const { error } = await supabaseClient.rpc('decline_trade_offer', { p_offer_id: btn.dataset.tradeDecline });
          if (error) { alert(error.message); return; }
          await loadTradeHub();
          renderSimulationScreen();
        });
      });
    }

    function renderUltimatePerformanceContent(owned) {
      const tab = simulationState.perfTab || 'stats';
      const defaultSort = simulationState.perfDefaultSort || 'overallDesc';
      const search = norm(simulationState.perfSearch || '');

      const filtered = owned.filter(card => {
        if (!search) return true;
        return norm(cleanPlayerName(card.name)).includes(search) || norm(card.name).includes(search);
      });

      const parseStatNum = val => {
        const n = parseFloat(String(val ?? '').replace('%', ''));
        return Number.isFinite(n) ? n : -999;
      };

      const applyDefaultSort = (a, b) => {
        const nameA = cleanPlayerName(a.name);
        const nameB = cleanPlayerName(b.name);
        if (defaultSort === 'alpha') return nameA.localeCompare(nameB) || (b.overall - a.overall);
        return (b.overall - a.overall) || nameA.localeCompare(nameB);
      };

      const attrPill = val => {
        const cls = val >= 85 ? 'elite' : val >= 75 ? 'high' : val >= 65 ? 'mid' : 'low';
        return `<span class="ut-attr-pill ${cls}">${val}</span>`;
      };

      const renderPlayerCell = (card, idx) => {
        const pos = obtenerPerfil(card.name).posicion || '-';
        const rankCls = idx === 0 ? 'top1' : idx === 1 ? 'top2' : idx === 2 ? 'top3' : '';
        return `
          <td class="player-col">
            <div class="ut-perf-player">
              <span class="ut-perf-rank ${rankCls}">${idx + 1}</span>
              <img class="ut-perf-thumb" src="${cardImage(card)}" alt="${escapeHtml(card.name)}">
              <div>
                <div class="ut-perf-name">${escapeHtml(cleanPlayerName(card.name))}${card.isSpecial ? ' ✨' : ''}</div>
                <div class="ut-perf-sub">${escapeHtml(pos)} · ${card.overall} OVR</div>
              </div>
            </div>
          </td>
        `;
      };

      let bodyHtml = '';

      if (tab === 'stats') {
        const statCols = [
          { key: 'games', label: 'PJ' },
          { key: 'pointsPerGame', label: 'PTS' },
          { key: 'reboundsPerGame', label: 'REB' },
          { key: 'assistsPerGame', label: 'AST' },
          { key: 'stealsPerGame', label: 'ROB' },
          { key: 'blocksPerGame', label: 'TAP' },
          { key: 'turnoversPerGame', label: 'PER' },
          { key: 'fieldGoalPercentage', label: 'TC%' },
          { key: 'threePointPercentage', label: '3P%' },
          { key: 'ratingPerGame', label: 'VAL' },
          { key: 'mvps', label: 'MVP' }
        ];
        const activeSort = simulationState.perfStatSort;

        const sorted = [...filtered].sort((a, b) => {
          if (activeSort) {
            const valA = parseStatNum(clubState.playerStats[a.id]?.[activeSort]);
            const valB = parseStatNum(clubState.playerStats[b.id]?.[activeSort]);
            if (valB !== valA) return valB - valA;
          }
          return applyDefaultSort(a, b);
        });

        const headers = statCols.map(col => `
          <th class="sortable ${activeSort === col.key ? 'active-sort' : ''}" data-perf-stat-sort="${col.key}" title="Ordenar por ${col.label}">
            ${col.label}${activeSort === col.key ? ' ↓' : ''}
          </th>
        `).join('');

        const rows = sorted.length ? sorted.map((card, idx) => {
          const st = clubState.playerStats[card.id] || {};
          const cells = statCols.map(col => {
            const raw = st[col.key];
            const display = raw !== undefined && raw !== null && raw !== '' ? raw : '-';
            const isHighlighted = activeSort === col.key && display !== '-';
            return `<td style="${isHighlighted ? 'color:#d9ff8d;font-weight:900;' : ''}">${display}</td>`;
          }).join('');
          return `<tr data-ut-card="${card.id}">${renderPlayerCell(card, idx)}${cells}</tr>`;
        }).join('') : `<tr><td colspan="${statCols.length + 1}" style="padding:24px;color:#9cbab3;">No hay jugadores que coincidan con la búsqueda.</td></tr>`;

        bodyHtml = `
          <div class="ut-perf-table-wrap">
            <table class="ut-perf-table">
              <thead><tr><th class="player-col">Jugador</th>${headers}</tr></thead>
              <tbody>${rows}</tbody>
            </table>
          </div>
        `;
      } else {
        const categories = [
          { id: 'all', label: 'Todos', attrs: [
            ['tiro_cercano', 'TCer'], ['bandeja_en_carrera', 'Band'],
            ['tiro_media_distancia', 'Med'], ['triple', '3P'],
            ['precision_pase', 'Pase'], ['manejo_balon', 'Man'],
            ['defensa_interior', 'D.Int'], ['defensa_exterior', 'D.Ext'], ['robo', 'Rob'], ['tapon', 'Tap'],
            ['rebote_ofensivo', 'R.Of'], ['rebote_defensivo', 'R.Def'],
            ['velocidad', 'Vel'], ['agilidad', 'Agi'], ['fuerza', 'Fue']
          ]},
          { id: 'finalizacion', label: 'Finalización', attrs: [['tiro_cercano', 'Tiro Cercano'], ['bandeja_en_carrera', 'Bandeja']] },
          { id: 'tiro', label: 'Tiro', attrs: [['tiro_media_distancia', 'Media Dist.'], ['triple', 'Triple']] },
          { id: 'pase', label: 'Pase', attrs: [['precision_pase', 'Prec. Pase'], ['manejo_balon', 'Manejo']] },
          { id: 'defensa', label: 'Defensa', attrs: [['defensa_interior', 'Def. Interior'], ['defensa_exterior', 'Def. Exterior'], ['robo', 'Robo'], ['tapon', 'Tapón']] },
          { id: 'rebote', label: 'Rebote', attrs: [['rebote_ofensivo', 'Reb. Ofensivo'], ['rebote_defensivo', 'Reb. Defensivo']] },
          { id: 'fisico', label: 'Físico', attrs: [['velocidad', 'Velocidad'], ['agilidad', 'Agilidad'], ['fuerza', 'Fuerza']] }
        ];

        const activeCat = categories.find(c => c.id === simulationState.perfAttrCat) || categories[0];
        const activeSort = simulationState.perfAttrSort;

        const sorted = [...filtered].sort((a, b) => {
          if (activeSort) {
            const valA = getSimulationStats(a.name)[activeSort] || 0;
            const valB = getSimulationStats(b.name)[activeSort] || 0;
            if (valB !== valA) return valB - valA;
          }
          return applyDefaultSort(a, b);
        });

        const catButtons = categories.map(cat => `
          <button type="button" class="ut-perf-cat ${activeCat.id === cat.id ? 'active' : ''}" data-perf-cat="${cat.id}">${cat.label}</button>
        `).join('');

        const headers = activeCat.attrs.map(([key, label]) => `
          <th class="sortable ${activeSort === key ? 'active-sort' : ''}" data-perf-attr-sort="${key}" title="Ordenar por ${label}">
            ${label}${activeSort === key ? ' ↓' : ''}
          </th>
        `).join('');

        const rows = sorted.length ? sorted.map((card, idx) => {
          const st = getSimulationStats(card.name);
          const cells = activeCat.attrs.map(([key]) => `<td>${attrPill(st[key] || 60)}</td>`).join('');
          return `<tr data-ut-card="${card.id}">${renderPlayerCell(card, idx)}${cells}</tr>`;
        }).join('') : `<tr><td colspan="${activeCat.attrs.length + 1}" style="padding:24px;color:#9cbab3;">No hay jugadores que coincidan con la búsqueda.</td></tr>`;

        bodyHtml = `
          <div class="ut-perf-cats">${catButtons}</div>
          <div class="ut-perf-table-wrap">
            <table class="ut-perf-table">
              <thead><tr><th class="player-col">Jugador</th>${headers}</tr></thead>
              <tbody>${rows}</tbody>
            </table>
          </div>
        `;
      }

      return `
        <div class="ut-title-row" style="flex-wrap:wrap; align-items:center;">
          <h2>Rendimiento del club</h2>
          <div class="ut-perf-header-controls">
            <input type="search" id="ut-perf-search" class="ut-perf-search" placeholder="Buscar jugador..." value="${escapeHtml(simulationState.perfSearch || '')}">
            <button type="button" class="ut-sort-btn ${defaultSort === 'overallDesc' ? 'active' : ''}" data-perf-default-sort="overallDesc" title="Orden base por media">Media ↓</button>
            <button type="button" class="ut-sort-btn ${defaultSort === 'alpha' ? 'active' : ''}" data-perf-default-sort="alpha" title="Orden base alfabético">A-Z</button>
          </div>
        </div>

        <div class="ut-perf-tabs" role="tablist">
          <button type="button" class="ut-perf-tab ${tab === 'stats' ? 'active' : ''}" data-perf-tab="stats">Estadísticas</button>
          <button type="button" class="ut-perf-tab ${tab === 'attributes' ? 'active' : ''}" data-perf-tab="attributes">Atributos</button>
        </div>

        ${bodyHtml}
      `;
    }

    function renderUltimateClub(root) {
      loadSavedLineups(false);
      const owned = clubState.catalog.filter(card => clubState.ownedIds.has(card.id));
      const cards = owned.length ? owned.map(card => renderUltimateCard(card, true)).join('') : '<div class="ut-empty">Tu álbum está vacío.</div>';

      // El carrusel normal del mercado solo muestra cartas estándar
      const regularCatalog = clubState.catalog.filter(card => !card.isSpecial && !ULTIMATE_SPECIAL_CARDS.some(s => s.id === card.id));
      const marketCards = regularCatalog.length > 3
        ? Array.from({ length: 3 }, (_, offset) => regularCatalog[(simulationState.marketIndex + offset) % regularCatalog.length])
        : regularCatalog;
      const market = marketCards.map(card => renderUltimateCard(card, clubState.ownedIds.has(card.id))).join('');

      let content = '';

      if (simulationState.clubView === 'market') {
        content = renderUltimateMarketContent();
      } else if (simulationState.clubView === 'events') {
        const evIdx = simulationState.specialEventIndex || 0;
        const eventsMeta = [
          {
            title: 'Equipo de la Semana (TOTW)',
            sub: 'Cartas IF y MOTM.'
          },
          {
            title: 'Evento Especial · Record Breaker',
            sub: 'Carta histórica Record Breaker de asistencias.'
          },
          {
            title: 'Evento Especial · Flashbacks',
            sub: 'Cartas históricas rememorando highlights del pasado.'
          }
        ];
        const currentMeta = eventsMeta[evIdx] || eventsMeta[0];

        content = `
          <div class="ut-title-row">
            <div>
              <h2 id="ut-event-title">${currentMeta.title}</h2>
              <p id="ut-event-sub">${currentMeta.sub}</p>
            </div>
            <button type="button" class="sim-action-button" id="ut-back-market">Volver al Mercado</button>
          </div>

          <div class="ut-events-stage">
            <button type="button" class="ut-event-nav-arrow prev" id="ut-event-prev" aria-label="Evento anterior"><span>‹</span></button>
            <div class="ut-events-slider" style="transform:translateX(-${evIdx * 100}%);">
              <!-- SLIDE 1: JUGADORES DE LA SEMANA (TOTW + MOTM) -->
              <div class="ut-event-slide" style="background-image:url('images/Fondo_TOTW.jpg');">
                <div class="ut-event-cards-row">
                  ${renderSpecialEventCard('aleix_if')}
                  ${renderSpecialEventCard('jamo_motm')}
                  ${renderSpecialEventCard('diaz_if')}
                </div>
              </div>
              <!-- SLIDE 2: RECORD BREAKER -->
              <div class="ut-event-slide" style="background-image:url('images/Fondo_Record_Breaker.png');">
                <div class="ut-event-cards-row">
                  ${renderSpecialEventCard('eric_record_breaker')}
                </div>
              </div>
              <!-- SLIDE 3: FLASHBACKS -->
              <div class="ut-event-slide" style="background-image:url('images/Fondo_Flashback.jpg');">
                <div class="ut-event-cards-row">
                  ${renderSpecialEventCard('raset_flashback')}
                  ${renderSpecialEventCard('llongueras_flashback')}
                </div>
              </div>
            </div>
            <button type="button" class="ut-event-nav-arrow next" id="ut-event-next" aria-label="Siguiente evento"><span>›</span></button>
          </div>

          <div class="ut-event-dots">
            <button type="button" class="ut-event-dot ${evIdx === 0 ? 'active' : ''}" data-ut-event-dot="0">🔥 Jugadores de la Semana</button>
            <button type="button" class="ut-event-dot ${evIdx === 1 ? 'active' : ''}" data-ut-event-dot="1">⚡ Record Breaker</button>
            <button type="button" class="ut-event-dot ${evIdx === 2 ? 'active' : ''}" data-ut-event-dot="2">⏪ Flashbacks</button>
          </div>
        `;
      } else if (simulationState.clubView === 'lineup') {
        if (!simulationState.lineupDraft) {
          simulationState.lineupDraft = JSON.parse(JSON.stringify(clubState.savedLineups));
          simulationState.lineupDirty = false;
        }

        const fmt = simulationState.lineupFormat || '5vs5';
        const coords = PITCH_LINEUP_COORDS[fmt] || PITCH_LINEUP_COORDS['5vs5'];
        const currentIds = simulationState.lineupDraft[fmt] || clubState.savedLineups[fmt] || [];

        const slotsHtml = coords.map((slot, idx) => {
          const leftPct = (slot.x / 2400 * 100).toFixed(2);
          const topPct = (slot.y / 1792 * 100).toFixed(2);
          const card = cardById(currentIds[idx]);
          return `
            <div class="ut-pitch-slot" style="left:${leftPct}%; top:${topPct}%;" data-pitch-slot="${idx}" title="Cambiar jugador">
              ${card
                ? `<img src="${cardImage(card)}" alt="${escapeHtml(card.name)}">`
                : `<div class="ut-pitch-slot-empty">+</div>`}
              <div class="ut-pitch-slot-label">
                <span class="ut-pitch-slot-pos">${escapeHtml(slot.role)}</span>
                ${escapeHtml(card ? (card.displayName || card.name) : 'Vacío')}
              </div>
            </div>
          `;
        }).join('');

        content = `
          <div class="ut-title-row">
            <div>
              <h2>Mi quinteto ${simulationState.lineupDirty ? '<span style="font-size:13px; color:#ffb454; font-weight:700;">(Cambios sin guardar)</span>' : ''}</h2>
              <p>Haz clic sobre cualquier carta en la pista para cambiar el titular y pulsa Guardar para confirmar.</p>
            </div>
          </div>
          <div class="ut-lineup-toolbar">
            <div class="ut-lineup-controls">
              <label for="ut-lineup-format" style="color:#cfe1ff; font-weight:700;">Formato:</label>
              <select id="ut-lineup-format">
                <option value="2vs2" ${fmt === '2vs2' ? 'selected' : ''}>Pareja (2 vs 2)</option>
                <option value="3vs3" ${fmt === '3vs3' ? 'selected' : ''}>Trío (3 vs 3)</option>
                <option value="4vs4" ${fmt === '4vs4' ? 'selected' : ''}>Cuarteto (4 vs 4)</option>
                <option value="5vs5" ${fmt === '5vs5' ? 'selected' : ''}>Quinteto (5 vs 5)</option>
              </select>
            </div>
            <div class="ut-lineup-controls">
              <button type="button" class="ut-primary sim-action-button" id="ut-save-lineup">💾 Guardar alineación</button>
              <button type="button" class="sim-action-button" id="ut-back-club">Volver a Mi Club</button>
            </div>
          </div>
          <div class="ut-pitch-board">
            ${slotsHtml}
          </div>
        `;

      } else if (simulationState.clubView === 'performance') {
        content = renderUltimatePerformanceContent(owned);

      } else {
        const filterTier = simulationState.clubFilterTier || 'all';
        const sortBy = simulationState.clubSortBy || 'alpha';

        // 1. Filtrar por tipo de carta (Bronce <= 64, Plata 65-74, Oro >= 75, Especiales)
        const isSpecialCard = c => Boolean(c.isSpecial || ULTIMATE_SPECIAL_CARDS.some(s => s.id === c.id));
        const filteredOwned = owned.filter(card => {
          if (filterTier === 'special') return isSpecialCard(card);
          if (filterTier === 'gold') return !isSpecialCard(card) && card.overall > 74;
          if (filterTier === 'silver') return !isSpecialCard(card) && card.overall > 64 && card.overall <= 74;
          if (filterTier === 'bronze') return !isSpecialCard(card) && card.overall <= 64;
          return true; // 'all'
        });

        // 2. Ordenar según el criterio activo
        filteredOwned.sort((a, b) => {
          const nameA = cleanPlayerName(a.name);
          const nameB = cleanPlayerName(b.name);
          if (sortBy === 'overallDesc') return (b.overall - a.overall) || nameA.localeCompare(nameB);
          if (sortBy === 'overallAsc') return (a.overall - b.overall) || nameA.localeCompare(nameB);
          return nameA.localeCompare(nameB) || (b.overall - a.overall);
        });

        const filteredCardsHtml = filteredOwned.length
          ? filteredOwned.map(card => renderUltimateCard(card, true)).join('')
          : '<div class="ut-empty">No tienes cartas de este tipo en tu club.</div>';

        const isOverallSort = sortBy === 'overallDesc' || sortBy === 'overallAsc';
        const overallArrow = sortBy === 'overallAsc' ? '↑' : '↓';

        content = `
          <div class="ut-club-Wrap">
            <div class="ut-title-row">
              <div>
                <h2>Mi club</h2>
                <p>Cartas desbloqueadas: ${owned.length} / ${clubState.catalog.length} ${filterTier !== 'all' ? `· Mostrando ${filteredOwned.length}` : ''}</p>
              </div>
              <div class="ut-club-filters">
                <select id="ut-club-tier-filter" class="ut-club-select" aria-label="Filtrar por tipo de carta">
                  <option value="all" ${filterTier === 'all' ? 'selected' : ''}>Todas las cartas</option>
                  <option value="special" ${filterTier === 'special' ? 'selected' : ''}>✨ Especiales</option>
                  <option value="gold" ${filterTier === 'gold' ? 'selected' : ''}>🥇 Oro (75+)</option>
                  <option value="silver" ${filterTier === 'silver' ? 'selected' : ''}>🥈 Plata (65-74)</option>
                  <option value="bronze" ${filterTier === 'bronze' ? 'selected' : ''}>🥉 Bronce (≤64)</option>
                </select>
                <button type="button" class="ut-sort-btn ${isOverallSort ? 'active' : ''}" id="ut-sort-overall" title="Alternar orden por media">
                  Media ${overallArrow}
                </button>
                <button type="button" class="ut-sort-btn ${sortBy === 'alpha' ? 'active' : ''}" id="ut-sort-alpha" title="Ordenar alfabéticamente">
                  A-Z
                </button>
              </div>
            </div>
            <div class="ut-card-grid">${filteredCardsHtml}</div>
            <button type="button" class="ut-lineup-fab" id="ut-open-lineup">📋 Mi quinteto</button>
          </div>
        `;
      }

      root.innerHTML = `<div class="ut-shell">${renderUltimateHeader()}${renderUltimateNav()}${content}<div class="ut-error">${escapeHtml(clubState.error)}</div></div>`;
      bindUltimateCommon(root);

      if (simulationState.clubView === 'market') {
        bindUltimateMarketEvents(root);
      }

      root.querySelector('#ut-market-prev')?.addEventListener('click', () => {
        simulationState.marketIndex = (simulationState.marketIndex - 1 + regularCatalog.length) % regularCatalog.length;
        renderSimulationScreen();
      });
      root.querySelector('#ut-market-next')?.addEventListener('click', () => {
        simulationState.marketIndex = (simulationState.marketIndex + 1) % regularCatalog.length;
        renderSimulationScreen();
      });
      root.querySelector('#ut-open-events')?.addEventListener('click', () => {
        simulationState.clubView = 'events';
        renderSimulationScreen();
      });
      root.querySelector('#ut-back-market')?.addEventListener('click', () => {
        simulationState.clubView = 'market';
        renderSimulationScreen();
      });

      const switchEventSlide = (newIdx) => {
        const eventsMeta = [
          {
            title: 'Equipo de la Semana (TOTW)',
            sub: 'Cartas IF y MOTM.'
          },
          {
            title: 'Evento Especial · Record Breaker',
            sub: 'Carta histórica Record Breaker de asistencias.'
          },
          {
            title: 'Evento Especial · Flashbacks',
            sub: 'Cartas históricas rememorando highlights del pasado.'
          }
        ];
        const total = eventsMeta.length;
        const idx = (newIdx + total) % total;
        simulationState.specialEventIndex = idx;

        const slider = root.querySelector('.ut-events-slider');
        if (slider) {
          slider.style.transform = `translateX(-${idx * 100}%)`;
        }

        const titleEl = root.querySelector('#ut-event-title');
        const subEl = root.querySelector('#ut-event-sub');
        if (titleEl) titleEl.textContent = eventsMeta[idx].title;
        if (subEl) subEl.textContent = eventsMeta[idx].sub;

        root.querySelectorAll('[data-ut-event-dot]').forEach(dot => {
          dot.classList.toggle('active', Number(dot.dataset.utEventDot) === idx);
        });
      };

      // Conectar las flechas y los botones inferiores con switchEventSlide
      root.querySelector('#ut-event-prev')?.addEventListener('click', () => switchEventSlide((simulationState.specialEventIndex || 0) - 1));
      root.querySelector('#ut-event-next')?.addEventListener('click', () => switchEventSlide((simulationState.specialEventIndex || 0) + 1));
      root.querySelectorAll('[data-ut-event-dot]').forEach(dot => {
        dot.addEventListener('click', () => switchEventSlide(Number(dot.dataset.utEventDot)));
      });

      root.querySelector('#ut-open-lineup')?.addEventListener('click', () => {
        simulationState.lineupDraft = JSON.parse(JSON.stringify(clubState.savedLineups));
        simulationState.lineupDirty = false;
        simulationState.clubView = 'lineup';
        renderSimulationScreen();
      });
      root.querySelector('#ut-back-club')?.addEventListener('click', () => {
        if (!confirmDiscardLineupChanges()) return;
        simulationState.clubView = 'club';
        renderSimulationScreen();
      });
      root.querySelector('#ut-lineup-format')?.addEventListener('change', event => {
        if (simulationState.lineupDirty) {
          const discard = window.confirm('⚠️ Tienes cambios sin guardar en este formato. ¿Quieres cambiar de formato y descartarlos?');
          if (!discard) {
            event.target.value = simulationState.lineupFormat || '5vs5';
            return;
          }
          simulationState.lineupDraft = JSON.parse(JSON.stringify(clubState.savedLineups));
          simulationState.lineupDirty = false;
        }
        simulationState.lineupFormat = event.target.value;
        renderSimulationScreen();
      });
      root.querySelector('#ut-save-lineup')?.addEventListener('click', async () => {
        const fmt = simulationState.lineupFormat || '5vs5';
        const draftToSave = simulationState.lineupDraft?.[fmt] || clubState.savedLineups[fmt] || [];
        simulationState.lineupDirty = false;
        await saveCurrentLineup(fmt, draftToSave, true);
        renderSimulationScreen();
      });
      root.querySelectorAll('[data-pitch-slot]').forEach(slotEl => {
        slotEl.addEventListener('click', () => {
          const fmt = simulationState.lineupFormat || '5vs5';
          openPitchSlotSwap(fmt, Number(slotEl.dataset.pitchSlot));
        });
      });

      root.querySelector('#ut-club-tier-filter')?.addEventListener('change', event => {
        simulationState.clubFilterTier = event.target.value;
        renderSimulationScreen();
      });
      root.querySelector('#ut-sort-overall')?.addEventListener('click', () => {
        simulationState.clubSortBy = simulationState.clubSortBy === 'overallDesc' ? 'overallAsc' : 'overallDesc';
        renderSimulationScreen();
      });
      root.querySelector('#ut-sort-alpha')?.addEventListener('click', () => {
        simulationState.clubSortBy = 'alpha';
        renderSimulationScreen();
      });
      root.querySelector('#ut-back-play')?.addEventListener('click', () => {
        simulationState.clubView = 'play';
        renderSimulationScreen();
      });
      root.querySelectorAll('[data-perf-tab]').forEach(btn => {
        btn.addEventListener('click', () => {
          simulationState.perfTab = btn.dataset.perfTab;
          renderSimulationScreen();
        });
      });
      root.querySelectorAll('[data-perf-default-sort]').forEach(btn => {
        btn.addEventListener('click', () => {
          simulationState.perfDefaultSort = btn.dataset.perfDefaultSort;
          simulationState.perfStatSort = null;
          simulationState.perfAttrSort = null;
          renderSimulationScreen();
        });
      });
      root.querySelectorAll('[data-perf-stat-sort]').forEach(th => {
        th.addEventListener('click', () => {
          const key = th.dataset.perfStatSort;
          simulationState.perfStatSort = simulationState.perfStatSort === key ? null : key;
          renderSimulationScreen();
        });
      });
      root.querySelectorAll('[data-perf-cat]').forEach(btn => {
        btn.addEventListener('click', () => {
          simulationState.perfAttrCat = btn.dataset.perfCat;
          simulationState.perfAttrSort = null;
          renderSimulationScreen();
        });
      });
      root.querySelectorAll('[data-perf-attr-sort]').forEach(th => {
        th.addEventListener('click', () => {
          const key = th.dataset.perfAttrSort;
          simulationState.perfAttrSort = simulationState.perfAttrSort === key ? null : key;
          renderSimulationScreen();
        });
      });
      const perfSearchInput = root.querySelector('#ut-perf-search');
      perfSearchInput?.addEventListener('input', event => {
        simulationState.perfSearch = event.target.value;
        const caret = event.target.selectionStart;
        renderSimulationScreen();
        const nextInput = document.getElementById('ut-perf-search');
        if (nextInput) {
          nextInput.focus();
          nextInput.setSelectionRange(caret, caret);
        }
      });
    }

    const ULTIMATE_TOURNAMENTS = [
      {
        id: 'iniciacion',
        name: 'Torneo de Iniciación',
        description: 'Supera 4 rondas eliminatorias para levantar el trofeo y llevarte un sobre de jugador.',
        format: '2vs2',
        winScore: 21,
        shotMode: 'classic',
        rounds: [
          { round: 1, name: 'Octavos', bonus: 500,  rule: '2 Bronces' },
          { round: 2, name: 'Cuartos', bonus: 1000, rule: '1 Bronce + 1 Plata/Oro' },
          { round: 3, name: 'Semifinal', bonus: 1500, rule: '1 Plata + 1 Aleatoria' },
          { round: 4, name: 'Final', bonus: 2500, rule: '1 Oro + 1 Plata' }
        ],
        packOdds: '50% Plata · 30% Oro · 20% Bronce (sin duplicados)'
      }
    ];

    function getTournamentById(id) {
      return ULTIMATE_TOURNAMENTS.find(t => t.id === id) || null;
    }

    function getTournamentProgress(tournamentId) {
      return clubState.tournaments?.[tournamentId] || {
        tournament_id: tournamentId,
        current_round: 1,
        status: 'in_progress'
      };
    }

    function createSeededRng(seedStr) {
      let h = 2166136261 >>> 0;
      for (let i = 0; i < seedStr.length; i++) {
        h ^= seedStr.charCodeAt(i);
        h = Math.imul(h, 16777619);
      }
      let a = h >>> 0;
      return function () {
        a |= 0;
        a = (a + 0x6D2B79F5) | 0;
        let t = Math.imul(a ^ (a >>> 15), 1 | a);
        t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
        return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
      };
    }

    function pickCardByTier(tier, excludedBaseNames, rng = Math.random) {
      const regular = clubState.catalog
        .filter(c => !c.isSpecial && !ULTIMATE_SPECIAL_CARDS.some(s => s.id === c.id))
        .sort((a, b) => a.id.localeCompare(b.id));

      const byTier = regular.filter(c => {
        if (tier === 'bronze') return c.overall <= 64;
        if (tier === 'silver') return c.overall >= 65 && c.overall <= 74;
        if (tier === 'gold') return c.overall >= 75;
        return true;
      });

      const basePool = byTier.length ? byTier : regular;
      if (!basePool.length) return null;

      // Elegimos sobre la lista completa ordenada para que cambiar tu pareja no mueva al rival
      const startIdx = Math.floor(rng() * basePool.length);
      for (let offset = 0; offset < basePool.length; offset++) {
        const candidate = basePool[(startIdx + offset) % basePool.length];
        if (!excludedBaseNames.has(norm(cleanPlayerName(candidate.name)))) {
          return candidate;
        }
      }

      const fallback = regular.filter(c => !excludedBaseNames.has(norm(cleanPlayerName(c.name))));
      if (!fallback.length) return null;
      return fallback[Math.floor(rng() * fallback.length)];
    }

    function generateTournamentOpponent(tournamentId, roundNumber, myTeamCardIds) {
      const userKey = clubState.session?.user?.id || clubState.profile?.id || clubState.profile?.email || 'guest';
      const baseSeed = `${userKey}::${tournamentId}::r${roundNumber}`;
      const tierRng = createSeededRng(`${baseSeed}::tier`);
      const slot1Rng = createSeededRng(`${baseSeed}::s1`);
      const slot2Rng = createSeededRng(`${baseSeed}::s2`);

      const excluded = new Set(
        (myTeamCardIds || []).map(id => norm(cleanPlayerName(cardById(id)?.name || id)))
      );

      let tier1 = 'bronze';
      let tier2 = 'bronze';

      if (roundNumber === 1) {
        // Octavos: 2 Bronces
        tier1 = 'bronze';
        tier2 = 'bronze';
      } else if (roundNumber === 2) {
        // Cuartos: 1 Bronce + 1 Plata (75%) u Oro (25%)
        tier1 = 'bronze';
        tier2 = tierRng() < 0.75 ? 'silver' : 'gold';
      } else if (roundNumber === 3) {
        // Semifinal: 1 Plata seguro + 1 (50% Plata, 30% Oro, 20% Bronce)
        tier1 = 'silver';
        const r = tierRng();
        tier2 = r < 0.50 ? 'silver' : (r < 0.80 ? 'gold' : 'bronze');
      } else {
        // Final: 1 Oro seguro + 1 Plata
        tier1 = 'gold';
        tier2 = 'silver';
      }

      const pickedNames = [];
      const addTier = (tier, rng) => {
        const card = pickCardByTier(tier, excluded, rng);
        if (card) {
          excluded.add(norm(cleanPlayerName(card.name)));
          pickedNames.push(card.name);
        }
      };

      addTier(tier1, slot1Rng);
      addTier(tier2, slot2Rng);

      return pickedNames;
    }

    function startTournamentMatch(tournament) {
      const prog = getTournamentProgress(tournament.id);
      if (prog.status === 'completed') return;

      // Guardamos ajustes de partido rápido para restaurarlos al salir
      simulationState.savedQuickSettings = { ...simulationState.settings };
      simulationState.settings = {
        format: tournament.format,
        winScore: tournament.winScore,
        shotMode: tournament.shotMode
      };
      simulationState.inTournamentMatch = true;
      simulationState.activeTournamentId = tournament.id;
      simulationState.tournamentMatchOutcome = null;

      const opp = generateTournamentOpponent(tournament.id, prog.current_round, simulationState.selectedTeamA);
      simulationState.previewTeamB = [...opp];
      startSimulationRoster();
    }

    function openTournamentChampionPack(cardId, fallbackCoins = 0) {
      const card = cardId ? cardById(cardId) : null;
      const modal = document.createElement('div');
      modal.className = 'ut-modal-backdrop';
      modal.innerHTML = `
        <div class="ut-swap-window" style="text-align:center; max-width:440px;">
          <button class="ut-close" type="button" aria-label="Cerrar">×</button>
          <div class="ut-brand" style="font-size:14px;">Campeón del Torneo</div>
          <h3 style="margin-top:6px;">${card ? '¡Sobre de Recompensa!' : '¡Colección Completa!'}</h3>
          <p>${card ? 'Pulsa sobre el sobre para descubrir tu nuevo jugador y añadirlo a tu club.' : `Ya tienes todas las cartas normales del juego. Has recibido +${fallbackCoins.toLocaleString('es-ES')} monedas extra.`}</p>
          ${card ? `
            <div class="ut-reward-pack-wrap">
              <div class="ut-reward-flip" id="ut-reward-flip">
                <div class="ut-reward-face ut-reward-front">
                  <span>🏆</span>
                  <strong>Sobre de Campeón</strong>
                  <small>Toca para abrir</small>
                </div>
                <div class="ut-reward-face ut-reward-back">
                  <img src="${cardImage(card)}" alt="${escapeHtml(card.name)}">
                </div>
              </div>
            </div>
            <div id="ut-reward-reveal-name" style="min-height:22px; font-weight:900; color:#d9ff8d; font-size:16px;"></div>
          ` : ''}
          <button type="button" class="ut-primary sim-action-button" id="ut-reward-close-btn" style="margin-top:14px;">Aceptar</button>
        </div>
      `;

      modal.querySelector('#ut-reward-flip')?.addEventListener('click', event => {
        const flipper = event.currentTarget;
        if (flipper.classList.contains('is-flipped')) return;
        flipper.classList.add('is-flipped');
        const nameEl = modal.querySelector('#ut-reward-reveal-name');
        if (nameEl && card) {
          nameEl.textContent = `¡${cleanPlayerName(card.name)} (${card.overall} OVR) añadido a tu club!`;
        }
      });

      const close = () => modal.remove();
      modal.addEventListener('click', event => {
        if (event.target === modal || event.target.closest('.ut-close') || event.target.closest('#ut-reward-close-btn')) close();
      });
      document.body.appendChild(modal);
    }

    function renderTournamentSection(root, owned) {
      const modeTabsHtml = `
        <div class="ut-play-mode-grid" role="tablist">
          <button type="button" class="ut-play-mode-card" data-play-mode="quick">
            <strong>Partido rápido</strong>
            <span>Elige formato, puntuación y rival al instante.</span>
          </button>
          <button type="button" class="ut-play-mode-card active" data-play-mode="tournament">
            <strong>Torneos</strong>
            <span>Eliminatorias por rondas con recompensas.</span>
          </button>
        </div>
      `;

      const activeTourney = getTournamentById(simulationState.activeTournamentId);

      // VISTA 1: LISTA DE TORNEOS ACTIVOS
      if (!activeTourney) {
        const cardsHtml = ULTIMATE_TOURNAMENTS.map(t => {
          const prog = getTournamentProgress(t.id);
          const isDone = prog.status === 'completed';
          const isStarted = !isDone && prog.current_round > 1;
          const badgeCls = isDone ? 'completed' : (isStarted ? 'progress' : 'active');
          const badgeText = isDone ? 'Completado' : (isStarted ? `Ronda ${prog.current_round}/4` : 'Disponible');

          return `
            <article class="ut-tourney-card ${isDone ? 'is-completed' : ''}">
              <div class="ut-tourney-head">
                <h3>${escapeHtml(t.name)}</h3>
                <span class="ut-tourney-badge ${badgeCls}">${badgeText}</span>
              </div>
              <p style="margin:0; color:#9cbab3; font-size:13px;">${escapeHtml(t.description)}</p>
              <div class="ut-tourney-rules">
                <span class="ut-tourney-rule">${t.format}</span>
                <span class="ut-tourney-rule">A ${t.winScore} puntos</span>
                <span class="ut-tourney-rule">Tiro clásico</span>
              </div>
              <button type="button" class="${isDone ? 'sim-action-button' : 'ut-primary sim-action-button'}" data-open-tourney="${t.id}">
                ${isDone ? 'Ver torneo completado' : (isStarted ? 'Continuar torneo' : 'Entrar al torneo')}
              </button>
            </article>
          `;
        }).join('');

        root.innerHTML = `
          <div class="ut-shell">
            ${renderUltimateHeader()}${renderUltimateNav()}
            ${modeTabsHtml}
            <div class="ut-title-row">
              <div>
                <h2>Torneos activos</h2>
                <p>Compite en eliminatorias para conseguir recompensas exclusivas.</p>
              </div>
            </div>
            <div class="ut-tourney-list">${cardsHtml}</div>
            <button type="button" class="ut-perf-fab" id="ut-open-perf">📊 Rendimiento</button>
          </div>
        `;

        bindUltimateCommon(root);
        root.querySelectorAll('[data-play-mode]').forEach(btn => btn.addEventListener('click', () => {
          simulationState.playMode = btn.dataset.playMode;
          renderSimulationScreen();
        }));
        root.querySelectorAll('[data-open-tourney]').forEach(btn => btn.addEventListener('click', () => {
          simulationState.activeTournamentId = btn.dataset.openTourney;
          renderSimulationScreen();
        }));
        root.querySelector('#ut-open-perf')?.addEventListener('click', () => {
          simulationState.clubView = 'performance';
          renderSimulationScreen();
        });
        return;
      }

      // VISTA 2: PROGRESIÓN Y PARTIDO DEL TORNEO SELECCIONADO
      const prog = getTournamentProgress(activeTourney.id);
      const isCompleted = prog.status === 'completed';
      const currentRound = prog.current_round || 1;
      const roundObj = activeTourney.rounds[currentRound - 1] || activeTourney.rounds[0];

      // Preparar pareja 2vs2 del usuario
      const playersPerTeam = 2;
      if (simulationState.selectionFormat !== activeTourney.format || simulationState.selectedTeamA.length !== playersPerTeam) {
        const saved = (clubState.savedLineups[activeTourney.format] || []).filter(id => owned.some(c => c.id === id));
        const picked = [...saved];
        for (const card of owned) {
          if (picked.length >= playersPerTeam) break;
          if (!picked.includes(card.id)) picked.push(card.id);
        }
        simulationState.selectedTeamA = picked.slice(0, playersPerTeam);
        simulationState.selectionFormat = activeTourney.format;
      }

      const enoughCards = owned.length >= playersPerTeam && simulationState.selectedTeamA.length === playersPerTeam;
      const oppNames = generateTournamentOpponent(activeTourney.id, currentRound, simulationState.selectedTeamA);

      const coinIcon = `<img src="images/moneda.png" alt="🪙" class="ut-coin-img">`;
      const stepsHtml = activeTourney.rounds.map(r => {
        const isDone = isCompleted || r.round < currentRound;
        const isCurrent = !isCompleted && r.round === currentRound;
        const cls = isDone ? 'done' : (isCurrent ? 'current' : '');
        return `
          <div class="ut-tourney-step ${cls}">
            <div class="ut-tourney-node">${isDone ? '✓' : r.round}</div>
            <div class="ut-tourney-step-label">${r.name}</div>
            <div class="ut-tourney-step-bonus">+${r.bonus.toLocaleString('es-ES')} ${coinIcon}</div>
          </div>
        `;
      }).join('') + `
        <div class="ut-tourney-step trophy ${isCompleted ? 'done' : ''}">
          <div class="ut-tourney-node">🏆</div>
          <div class="ut-tourney-step-label">Campeón</div>
          <div class="ut-tourney-step-bonus">+ Carta</div>
        </div>
      `;

      const previewTeamA = simulationState.selectedTeamA.map((cardId, slotIndex) => {
        const card = cardById(cardId);
        return card ? `<article class="ut-play-card selected" data-ut-swap-slot="${slotIndex}"><img src="${cardImage(card)}" alt="${escapeHtml(cleanPlayerName(card.name))}"><div class="ut-play-meta">Cambiar · ${escapeHtml(cleanPlayerName(card.name))} · ${escapeHtml(obtenerPerfil(card.name).posicion)}</div></article>` : '';
      }).join('');

      const previewTeamB = oppNames.map(name => {
        const card = cardById(norm(name)) || { id: norm(name), name };
        return `<article class="ut-play-card" data-ut-card="${card.id || norm(card.name)}" title="Ver atributos"><img src="${cardImage(card)}" alt="CPU ${escapeHtml(card.name)}"><div class="ut-play-meta">${escapeHtml(cleanPlayerName(card.name))} · ${escapeHtml(obtenerPerfil(card.name).posicion)}</div></article>`;
      }).join('');

      root.innerHTML = `
        <div class="ut-shell">
          ${renderUltimateHeader()}${renderUltimateNav()}
          ${modeTabsHtml}
          <div class="ut-title-row" style="flex-wrap:wrap; align-items:center;">
            <div>
              <h2>${escapeHtml(activeTourney.name)}</h2>
              <p>${activeTourney.format} · A ${activeTourney.winScore} puntos · Tiro clásico</p>
            </div>
            <button type="button" class="sim-action-button" id="ut-tourney-back">Volver a torneos</button>
          </div>

          <div class="ut-tourney-track">${stepsHtml}</div>

          ${isCompleted ? `
            <div class="ut-empty" style="border-color:#46d39a; color:#e2f1ee;">
              <div style="font-size:36px; margin-bottom:8px;">🏆</div>
              <strong style="font-size:18px; color:#46d39a;">¡Torneo completado!</strong>
              <p style="margin:6px 0 0; color:#9cbab3;">Ya has ganado el ${escapeHtml(activeTourney.name)} y reclamado todas sus recompensas.</p>
            </div>
          ` : `
            <div class="ut-tourney-prizes" style="margin-bottom:16px;">
              <div><strong>Ronda actual:</strong> ${roundObj.name} (${roundObj.rule})</div>
              <div><strong>Bonificación al ganar esta ronda:</strong> +${roundObj.bonus.toLocaleString('es-ES')} monedas extra${currentRound === 4 ? ' + Sobre de Carta Normal' : ''}</div>
            </div>
            <div class="ut-match-preview">
              <div>
                <div class="ut-side-label">TU PAREJA · ${simulationState.selectedTeamA.length}/2</div>
                <div class="ut-match-team">${previewTeamA}</div>
              </div>
              <span class="ut-vs">VS</span>
              <div>
                <div class="ut-side-label">RIVAL (${roundObj.name.toUpperCase()})</div>
                <div class="ut-match-team">${previewTeamB}</div>
              </div>
            </div>
            <div class="ut-actions sim-actions">
              <button type="button" class="ut-primary sim-action-button" id="ut-tourney-play" ${enoughCards ? '' : 'disabled'}>Jugar ${roundObj.name}</button>
            </div>
          `}
        </div>
      `;

      bindUltimateCommon(root);
      root.querySelectorAll('[data-play-mode]').forEach(btn => btn.addEventListener('click', () => {
        simulationState.playMode = btn.dataset.playMode;
        simulationState.activeTournamentId = null;
        renderSimulationScreen();
      }));
      root.querySelector('#ut-tourney-back')?.addEventListener('click', () => {
        simulationState.activeTournamentId = null;
        renderSimulationScreen();
      });
      root.querySelectorAll('[data-ut-swap-slot]').forEach(card => card.addEventListener('click', () => {
        // Temporalmente fijamos el formato del torneo para el modal de swap
        const prevFmt = simulationState.settings.format;
        simulationState.settings.format = activeTourney.format;
        openLineupSwap(Number(card.dataset.utSwapSlot));
        simulationState.settings.format = prevFmt;
      }));
      root.querySelector('#ut-tourney-play')?.addEventListener('click', () => startTournamentMatch(activeTourney));
    }

    function refreshOpponentPreview() {
      const format = SIMULATION_FORMAT_OPTIONS.find(option => option.value === simulationState.settings.format);
      const playersPerTeam = format?.playersPerTeam || 3;
      const myBaseNames = new Set(
        (simulationState.selectedTeamA || [])
          .map(cardId => norm(cleanPlayerName(cardById(cardId)?.name || cardId)))
          .filter(Boolean)
      );
      const availableOpponents = SIMULATION_POOL.filter(
        name => !myBaseNames.has(norm(cleanPlayerName(name)))
      );
      simulationState.previewTeamB = shuffleArray(availableOpponents).slice(0, playersPerTeam);
    }

    function renderUltimatePlayLobby(root) {
      loadSavedLineups();
      const fmtKey = simulationState.settings.format;
      const format = SIMULATION_FORMAT_OPTIONS.find(option => option.value === fmtKey);
      const playersPerTeam = format?.playersPerTeam || 3;
      const owned = clubState.catalog.filter(card => clubState.ownedIds.has(card.id));
      if (simulationState.playMode === 'tournament') {
        renderTournamentSection(root, owned);
        return;
      }
      const formatChanged = simulationState.selectionFormat !== fmtKey;

      let selectedIds = simulationState.selectedTeamA.filter(cardId => owned.some(card => card.id === cardId));

      // Si acabamos de entrar o cambiamos de formato, cargar el equipo titular guardado en Mi Quinteto
      if (selectedIds.length === 0 || formatChanged) {
        const savedForFormat = (clubState.savedLineups[fmtKey] || []).filter(cardId => owned.some(card => card.id === cardId));
        selectedIds = [...savedForFormat];
        for (const card of owned) {
          if (selectedIds.length >= playersPerTeam) break;
          if (!selectedIds.includes(card.id)) selectedIds.push(card.id);
        }
      }

      simulationState.selectedTeamA = selectedIds.slice(0, playersPerTeam);
      simulationState.selectionFormat = fmtKey;
      const enoughCards = owned.length >= playersPerTeam && selectedIds.length === playersPerTeam;
      const myBaseNames = new Set(
        simulationState.selectedTeamA
          .map(cardId => norm(cleanPlayerName(cardById(cardId)?.name || cardId)))
          .filter(Boolean)
      );
      const hasConflict = simulationState.previewTeamB.some(
        name => myBaseNames.has(norm(cleanPlayerName(name)))
      );
      if (simulationState.previewTeamB.length !== playersPerTeam || hasConflict) refreshOpponentPreview();      const previewTeamB = simulationState.previewTeamB.map(name => cardById(norm(name)) || { id: norm(name), name }).map(card => `<article class="ut-play-card" data-ut-card="${card.id || norm(card.name)}" title="Ver atributos"><img src="${cardImage(card)}" alt="CPU ${escapeHtml(card.name)}"><div class="ut-play-meta">${escapeHtml(cleanPlayerName(card.name))} · ${escapeHtml(obtenerPerfil(card.name).posicion)}</div></article>`).join('');
      const previewTeamA = simulationState.selectedTeamA.map((cardId, slotIndex) => { const card = cardById(cardId); return card ? `<article class="ut-play-card selected" data-ut-swap-slot="${slotIndex}"><img src="${cardImage(card)}" alt="${escapeHtml(cleanPlayerName(card.name))}"><div class="ut-play-meta">Cambiar · ${escapeHtml(cleanPlayerName(card.name))} · ${escapeHtml(obtenerPerfil(card.name).posicion)}</div></article>` : ''; }).join('');
      root.innerHTML = `<div class="ut-shell">${renderUltimateHeader()}${renderUltimateNav()}<div class="ut-play-mode-grid" role="tablist"><button type="button" class="ut-play-mode-card active" data-play-mode="quick"><strong>Partido rápido</strong><span>Elige formato, puntuación y rival al instante.</span></button><button type="button" class="ut-play-mode-card" data-play-mode="tournament"><strong>Torneos</strong><span>Eliminatorias por rondas con recompensas.</span></button></div><div class="ut-title-row"><div><h2>Partido rápido</h2><p>Selecciona ${playersPerTeam} titulares. Pulsa una carta para cambiarla por otra de tu club.</p></div></div><div class="sim-config"><label for="sim-format-select">Formato<select id="sim-format-select">${SIMULATION_FORMAT_OPTIONS.map(option => `<option value="${option.value}" ${simulationState.settings.format === option.value ? 'selected' : ''}>${option.label}</option>`).join('')}</select></label><label for="sim-win-select">Victoria<select id="sim-win-select">${SIMULATION_WIN_OPTIONS.map(option => `<option value="${option.value}" ${simulationState.settings.winScore === option.score ? 'selected' : ''}>${option.label}</option>`).join('')}</select></label><label for="sim-shotmode-select">Mecánica de tiro<select id="sim-shotmode-select">${SIMULATION_SHOT_MODE_OPTIONS.map(option => `<option value="${option.value}" ${(simulationState.settings.shotMode || 'classic') === option.value ? 'selected' : ''}>${option.label}</option>`).join('')}</select></label></div><div class="ut-match-preview"><div><div class="ut-side-label">TU EQUIPO · ${simulationState.selectedTeamA.length}/${playersPerTeam}</div><div class="ut-match-team">${previewTeamA || '<div class="ut-empty">Sin cartas</div>'}</div></div><span class="ut-vs">VS</span><div><div class="ut-side-label">RIVAL <button type="button" class="ut-dice" id="ut-reroll" aria-label="Cambiar rival" title="Cambiar rival">⚄</button></div><div class="ut-match-team">${previewTeamB}</div></div></div><div class="ut-actions sim-actions"><button type="button" class="ut-primary sim-action-button" id="sim-start-btn" ${enoughCards ? '' : 'disabled'}>Iniciar partido</button><button type="button" class="sim-action-button" data-ut-view="market">Ir al mercado</button></div>${enoughCards ? '' : `<div class="ut-error">Selecciona suficientes cartas para el formato ${format?.label || ''}, o consigue más en el Mercado.</div>`}<button type="button" class="ut-perf-fab" id="ut-open-perf">📊 Rendimiento</button></div>`;      bindUltimateCommon(root);
      root.querySelectorAll('[data-play-mode]').forEach(btn => btn.addEventListener('click', () => {
        simulationState.playMode = btn.dataset.playMode;
        renderSimulationScreen();
      }));
      root.querySelectorAll('[data-ut-swap-slot]').forEach(card => card.addEventListener('click', () => openLineupSwap(Number(card.dataset.utSwapSlot))));
      root.querySelector('#sim-start-btn')?.addEventListener('click', startSimulationRoster);
      root.querySelector('#ut-open-perf')?.addEventListener('click', () => {
        simulationState.clubView = 'performance';
        renderSimulationScreen();
      });
      root.querySelector('#ut-reroll')?.addEventListener('click', () => { refreshOpponentPreview(); renderSimulationScreen(); });
      root.querySelector('#sim-format-select')?.addEventListener('change', event => { simulationState.settings.format = event.target.value; simulationState.previewTeamB = []; renderSimulationScreen(); });
      root.querySelector('#sim-win-select')?.addEventListener('change', event => { simulationState.settings.winScore = Number(event.target.value); renderSimulationScreen(); });
      root.querySelector('#sim-shotmode-select')?.addEventListener('change', event => {
        simulationState.settings.shotMode = event.target.value;
        renderSimulationScreen();
      });
    }

    function renderSimulationScreen() {
      const root = document.getElementById('sim-content');
      if (!root) return;
      if (!simulationState.accessGranted) {
        renderSimulationAccessGate(root);
        return;
      }

      if (!clubState.profile && !clubState.loading && !clubState.initialized) {
        loadClubData().then(() => renderSimulationScreen());
        renderUltimateAuth(root);
        return;
      }
      if (clubState.loading) { root.innerHTML = '<div class="ut-shell"><div class="ut-empty">Cargando tu club...</div></div>'; return; }
      if (clubState.welcomePending) { renderUltimateWelcome(root); return; }
      if (!clubState.profile) { renderUltimateAuth(root); return; }
      if (!clubState.profile.username) {
        root.innerHTML = `<div class="ut-shell"><div class="ut-auth"><div class="ut-brand">Ultimate Club</div><h2>Elige tu nombre de usuario</h2><p>Necesitas un nombre para entrar al club.</p><form id="ut-username-form"><input id="ut-username" required minlength="3" maxlength="24" placeholder="Nombre de usuario"><button class="ut-primary" type="submit">Entrar al club</button></form><div class="ut-error">${escapeHtml(clubState.error)}</div></div></div>`;
        root.querySelector('#ut-username-form')?.addEventListener('submit', event => { event.preventDefault(); saveClubUsername(root.querySelector('#ut-username').value); });
        return;
      }
      if (simulationState.phase !== 'live' && simulationState.canvas) destroyCanvasSimulation();
      if (simulationState.phase === 'lobby' && simulationState.clubView !== 'play') { renderUltimateClub(root); return; }
      if (simulationState.phase === 'lobby' && simulationState.clubView === 'play') { renderUltimatePlayLobby(root); return; }

      if (simulationState.phase === 'lobby') {
        root.innerHTML = `
          <div class="sim-shell">
            <div class="sim-lobby">
              <div class="sim-hero">
                <button type="button" class="sim-main-button btn-accent" id="sim-start-btn">Jugar</button>
              </div>
              <div class="sim-config">
                <label for="sim-format-select">Formato<select id="sim-format-select">${SIMULATION_FORMAT_OPTIONS.map(option => `<option value="${option.value}" ${simulationState.settings.format === option.value ? 'selected' : ''}>${option.label}</option>`).join('')}</select></label>
                <label for="sim-win-select">Victoria<select id="sim-win-select">${SIMULATION_WIN_OPTIONS.map(option => `<option value="${option.value}" ${simulationState.settings.winScore === option.score ? 'selected' : ''}>${option.label}</option>`).join('')}</select></label>
                <label for="sim-shotmode-select">Mecánica de tiro<select id="sim-shotmode-select">${SIMULATION_SHOT_MODE_OPTIONS.map(option => `<option value="${option.value}" ${(simulationState.settings.shotMode || 'classic') === option.value ? 'selected' : ''}>${option.label}</option>`).join('')}</select></label>
              </div>
              <div class="sim-available">
                <h3>Jugadores disponibles</h3>
                <div class="sim-available-grid">
                  ${SIMULATION_POOL.map(player => `
                    <div class="sim-player-card" tabindex="0">
                      <img src="${getPlayerPhoto(player)}" alt="${player}" />
                      <div>
                        <div class="name">${player}</div>
                        <div class="role">${getAvailablePlayerMeta(player)}</div>
                      </div>
                      ${getPlayerTooltip(player, false)}
                    </div>
                  `).join('')}
                </div>
              </div>
            </div>
          </div>
        `;
        const startBtn = document.getElementById('sim-start-btn');
        if (startBtn) startBtn.addEventListener('click', startSimulationRoster);
        document.getElementById('sim-format-select')?.addEventListener('change', event => {
          simulationState.settings.format = event.target.value;
        });
        document.getElementById('sim-win-select')?.addEventListener('change', event => {
          const option = SIMULATION_WIN_OPTIONS.find(item => item.value === event.target.value);
          if (option) simulationState.settings.winScore = option.score;
        });
        bindSimulationPlayerCards();
        return;
      }

      if (simulationState.phase === 'roster') {
        const teamA = simulationState.teams.A || [];
        const teamB = simulationState.teams.B || [];
        root.innerHTML = `
          <div class="sim-shell">
            <div class="sim-roster">
              <div class="sim-setup">
                <div class="sim-team">
                  <h3>Equipo A</h3>
                  <div class="sim-players">
                    ${teamA.map(player => `
                      <div class="sim-player-card" tabindex="0">
                        <img src="${cardImage(cardById(norm(player)) || { name: player })}" alt="${player}" />
                        <div>
                          <div class="name">${player}</div>
                          <div class="role">Jugador</div>
                        </div>
                        ${getPlayerTooltip(player)}
                      </div>
                    `).join('')}
                  </div>
                </div>
                <div class="sim-team">
                  <h3>Equipo B</h3>
                  <div class="sim-players">
                    ${teamB.map(player => `
                      <div class="sim-player-card" tabindex="0">
                        <img src="${cardImage(cardById(norm(player)) || { name: player })}" alt="${player}" />
                        <div>
                          <div class="name">${player}</div>
                          <div class="role">CPU</div>
                        </div>
                        ${getPlayerTooltip(player)}
                      </div>
                    `).join('')}
                  </div>
                </div>
              </div>
              <div class="sim-actions">
                <button type="button" class="sim-action-button primary" id="sim-begin-match">Iniciar Partido</button>
                <button type="button" class="sim-action-button" id="sim-reroll">Volver a generar equipos</button>
                <button type="button" class="sim-action-button" id="sim-back-lobby">Volver atrás</button>
              </div>
            </div>
          </div>
        `;
        document.getElementById('sim-begin-match')?.addEventListener('click', beginMatch);
        document.getElementById('sim-reroll')?.addEventListener('click', startSimulationRoster);
        document.getElementById('sim-back-lobby')?.addEventListener('click', () => { simulationState.phase = 'lobby'; renderSimulationScreen(); });
        bindSimulationPlayerCards();
        return;
      }

      if (simulationState.phase === 'live') {
        // Si defiende el usuario (ataca la CPU), SIEMPRE destruye canvas y muestra vista PBP
        if (simulationState.possession === 'B') {
          if (simulationState.canvas) destroyCanvasSimulation();
          renderCanvasDefensePbp(root);
          return;
        }

        // Si ataca el usuario pero no había canvas (venimos de vista defensiva),
        // forzamos la cuenta atrás para que NUNCA empiece en juego vivo directamente.
        if (!simulationState.canvas) {
          simulationState.pendingCanvasCountdown = true;
        }

        renderCanvasSimulationScreen(root);
        return;
        /*
        const teamA = simulationState.teams.A || [];
        const teamB = simulationState.teams.B || [];
        const shotChoices = [
          ['tiro_cercano', 'Tiro Cercano'],
          ['bandeja_en_carrera', 'Bandeja'],
          ['tiro_media_distancia', 'Media Distancia'],
          ['triple', 'Triple']
        ];
        const userPassOptions = teamA.filter(player => player !== simulationState.activePlayer);
        const userPickOptions = teamA.filter(player => player !== simulationState.activePlayer);
        const renderDecisionPanel = () => {
          if (simulationState.pendingFollowupTimeout) {
            return `
              <div class="sim-decision-panel">
                <h4>Se está resolviendo la jugada</h4>
                <p class="sub">Espera al rebote o a la acción defensiva.</p>
              </div>
            `;
          }
          if (simulationState.possession !== 'A' || simulationState.matchOver) {
            return `
              <div class="sim-decision-panel">
                <h4>${simulationState.possession === 'B' ? 'Turno de la CPU' : 'Espera'}</h4>
                <p class="sub">${simulationState.possession === 'B' ? 'La CPU está atacando y tú defiendes.' : 'Pasa a la siguiente acción.'}</p>
              </div>
            `;
          }
          return `
            <div class="sim-decision-panel">
              <h4>Tu decisión</h4>
              <div style="margin-bottom:12px">
                <div class="sim-pill">Posee: ${simulationState.activePlayer || 'Sin balón'}</div>
              </div>
              <div style="display:flex; flex-direction:column; gap:8px;">
                <div>
                  <div style="font-weight:700; margin-bottom:6px;">Pasar</div>
                  <div class="sim-actions">
                    ${userPassOptions.map(player => `<button type="button" class="sim-action-button" data-sim-pass="${player}">Pase a ${player}</button>`).join('')}
                  </div>
                </div>
                <div>
                  <div style="font-weight:700; margin-bottom:6px;">Tirar</div>
                  <div class="sim-actions">
                    ${shotChoices.map(([type, label]) => `<button type="button" class="sim-action-button" data-sim-shot="${type}">${label}</button>`).join('')}
                  </div>
                </div>
                <div>
                  <div style="font-weight:700; margin-bottom:6px;">Pick and Roll</div>
                  <div class="sim-actions">
                    ${userPickOptions.map(player => `<button type="button" class="sim-action-button" data-sim-pick="${player}">Bloquea con ${player}</button>`).join('')}
                  </div>
                </div>
              </div>
            </div>
          `;
        };

        root.innerHTML = `
          <div class="sim-shell">
            <div class="sim-game">
              <div class="sim-scorebar">
                <div class="sim-scoreline">
                  <span class="sim-pill">Equipo A</span>
                  <span class="sim-score">${simulationState.score.A}<small> - </small>${simulationState.score.B}</span>
                  <span class="sim-pill">Equipo B</span>
                </div>
                <div class="sim-status">
                  <span class="sim-pill">Posee: ${simulationState.possession === 'A' ? 'A' : 'B'}</span>
                  <span class="sim-pill">Jugador: ${simulationState.activePlayer || '-'}</span>
                  <span class="sim-pill">Marcaje: ${simulationState.activePlayer ? describeMarcaje(simulationState.possession, simulationState.activePlayer) : 'Sin marca'}</span>
                  <button type="button" class="sim-action-button" id="sim-exit-live">Salir del partido</button>
                </div>
              </div>
              <div class="sim-live-grid">
                <div class="sim-feed">
                  <div style="display:flex; justify-content:space-between; align-items:center; gap:12px;">
                    <strong>Play-by-play</strong>
                  </div>
                  ${(simulationState.messageQueue.length ? simulationState.messageQueue : [{ text: 'Esperando siguiente acción...', type: 'info'}]).map(item => `<div class="sim-feed-item ${item.type === 'warning' ? 'warning' : ''}">${item.text}</div>`).join('')}
                </div>
                <div class="sim-right-panel">
                  ${renderDecisionPanel()}
                </div>
              </div>
            </div>
          </div>
        `;

        document.getElementById('sim-exit-live')?.addEventListener('click', () => {
          const shouldExit = window.confirm('¿Seguro que quieres abandonar? No recibirás monedas ni se registrará la partida.');
          if (!shouldExit) return;
          resetSimulationStateForNewMatch();
          simulationState.phase = 'lobby';
          simulationState.clubView = 'play';
          renderSimulationScreen();
        });
        document.querySelectorAll('[data-sim-pass]').forEach(button => {
          button.addEventListener('click', () => {
            const toPlayer = button.getAttribute('data-sim-pass');
            handleUserAction('pass', { from: simulationState.activePlayer, to: toPlayer });
          });
        });
        document.querySelectorAll('[data-sim-shot]').forEach(button => {
          button.addEventListener('click', () => {
            const shotType = button.getAttribute('data-sim-shot');
            handleUserAction('shot', { from: simulationState.activePlayer, shotType });
          });
        });
        document.querySelectorAll('[data-sim-pick]').forEach(button => {
          button.addEventListener('click', () => {
            const blocker = button.getAttribute('data-sim-pick');
            handleUserAction('pick', { handler: simulationState.activePlayer, blocker });
          });
        });
        return;
        */
      }

      if (simulationState.phase === 'finished') {
        recordSimulationPlayerStats();
        if (!simulationState.rewardApplied) {
          applyMatchReward().then(() => {
            if (simulationState.phase === 'lobby') renderSimulationScreen();
          });
        }
        const rewardData = calculateMatchReward();
        const winner = simulationState.winner === 'A' ? 'Equipo A' : 'Equipo B';
        const coinIcon = `<img src="images/moneda.png" alt="🪙" class="ut-coin-img">`;
        const breakdownLinesHtml = rewardData.lines.map(item => {
          const sign = item.kind === 'base' ? '' : (item.amount > 0 ? '+' : '');
          const cls = item.kind === 'base' ? '' : (item.amount > 0 ? 'pos' : (item.amount < 0 ? 'neg' : ''));
          return `<div class="sim-reward-line"><span>${escapeHtml(item.label)}</span><span class="val ${cls}">${sign}${item.amount}</span></div>`;
        }).join('');
        const multiplierLineHtml = rewardData.isMeterMode
          ? `<div class="sim-reward-line"><span>Multiplicador Barra de tiro</span><span class="val mult">×2</span></div>`
          : '';
        const winnerPlayers = simulationState.teams[simulationState.winner] || [];
        const loserPlayers = simulationState.winner === 'A' ? simulationState.teams.B : simulationState.teams.A;
        const mvp = [...simulationState.teams.A.map(player => ['A', player]), ...simulationState.teams.B.map(player => ['B', player])].reduce((best, [team, player]) => {
          const stats = getBoxScoreEntry(team, player) || { pts:0, reb:0, ast:0, stl:0, blk:0, tov:0 };
          const rating = (stats.pts || 0) + (stats.reb || 0) + (stats.ast || 0) + (stats.stl || 0) + (stats.blk || 0) - (stats.tov || 0);
          const points = stats.pts || 0;
          if (!best || rating > best.rating || (rating === best.rating && points > best.points)) {
            return { team, player, rating, points };
          }
          return best;
        }, null);
        const buildRows = (team) => {
          const players = simulationState.teams[team] || [];
          return players.map(player => {
            const stats = getBoxScoreEntry(team, player) || { pts:0, reb:0, ast:0, stl:0, blk:0, tov:0, fgm:0, fga:0, tpm:0, tpa:0 };
            const reb = stats.reb || (stats.oreb || 0) + (stats.dreb || 0);
            const fgp = stats.fga ? ((stats.fgm / stats.fga) * 100) : 0;
            const tpp = stats.tpa ? ((stats.tpm / stats.tpa) * 100) : 0;
            const rating = stats.pts + (stats.reb || 0) + stats.ast + stats.stl + stats.blk - stats.tov;
            return `
              <tr class="${mvp && mvp.team === team && mvp.player === player ? 'mvp-row' : ''}">
                <td>${cleanPlayerName(player)}${mvp && mvp.team === team && mvp.player === player ? '<span class="sim-mvp-badge">MVP</span>' : ''}</td>
                <td>${stats.pts}</td>
                <td>${reb}</td>
                <td>${stats.ast}</td>
                <td>${stats.stl}</td>
                <td>${stats.blk}</td>
                <td>${stats.tov}</td>
                <td>${stats.fgm}/${stats.fga} (${fgp.toFixed(1)}%)</td>
                <td>${stats.tpm}/${stats.tpa} (${tpp.toFixed(1)}%)</td>
                <td>${rating}</td>
              </tr>
            `;
          }).join('');
        };
        root.innerHTML = `
          <div class="sim-shell">
            <div class="sim-finish">
              <div class="sim-result-card">
                <h2>¡${winner} ha ganado el partido!</h2>
                <div class="sim-score" style="font-size:22px; margin-top:10px;">Equipo A ${simulationState.score.A} - ${simulationState.score.B} Equipo B</div>
               <div class="sim-reward-row">
                  <span>${rewardData.won ? '¡Victoria!' : 'Derrota:'} <strong style="color:#d9ff8d">+${rewardData.total.toLocaleString('es-ES')}</strong> ${coinIcon} monedas añadidas a tu club.${rewardData.isMeterMode ? ' <span style="color:#d9ff8d;">(×2 Barra de tiro)</span>' : ''}</span>
                  <button type="button" class="sim-reward-toggle" id="sim-reward-toggle" aria-expanded="false">Ver desglose ▾</button>
                </div>
                <div class="sim-reward-breakdown" id="sim-reward-breakdown" hidden>
                  ${breakdownLinesHtml}
                  ${multiplierLineHtml}
                  <div class="sim-reward-line total">
                    <span>Total obtenido</span>
                    <span class="val mult">+${rewardData.total.toLocaleString('es-ES')} ${coinIcon}</span>
                  </div>
                </div>
                ${simulationState.inTournamentMatch && simulationState.tournamentMatchOutcome ? `
                  <div class="ut-tourney-banner ${simulationState.tournamentMatchOutcome.won ? '' : 'lost'}">
                    <div>
                      ${simulationState.tournamentMatchOutcome.isChampion
                        ? `<strong>🏆 ¡CAMPEÓN DEL TORNEO!</strong> +${simulationState.tournamentMatchOutcome.bonusCoins.toLocaleString('es-ES')} monedas extra + Sobre de jugador.`
                        : simulationState.tournamentMatchOutcome.won
                          ? `<strong>✅ ¡Pasas de ${simulationState.tournamentMatchOutcome.roundName}!</strong> Bonificación de ronda: <strong style="color:#d9ff8d">+${simulationState.tournamentMatchOutcome.bonusCoins.toLocaleString('es-ES')}</strong> monedas.`
                          : `<strong>❌ Eliminado en ${simulationState.tournamentMatchOutcome.roundName}.</strong> Puedes volver a intentarlo desde Octavos.`}
                    </div>
                    ${simulationState.tournamentMatchOutcome.isChampion
                      ? `<button type="button" class="ut-primary sim-action-button" id="ut-open-champ-pack">Abrir sobre de Campeón</button>`
                      : ''}
                  </div>
                ` : ''}
                <div class="sim-mvp">MVP: ${mvp ? `${cleanPlayerName(mvp.player)} (${mvp.rating} VAL)` : 'Sin datos'}</div>
              </div>
              <div class="sim-finish-grid">
                <div class="sim-result-card">
                  <h3>Jugadores del equipo ganador</h3>
                  <div class="sim-result-team">
                    ${winnerPlayers.map(player => `<span class="sim-result-player winner"><img src="${getPlayerPhoto(player)}" alt="${cleanPlayerName(player)}" style="width:28px;height:28px;border-radius:50%;"/> ${cleanPlayerName(player)}</span>`).join('')}
                  </div>
                </div>
                <div class="sim-result-card">
                  <h3>Jugadores del equipo perdedor</h3>
                  <div class="sim-result-team">
                    ${loserPlayers.map(player => `<span class="sim-result-player"><img src="${getPlayerPhoto(player)}" alt="${cleanPlayerName(player)}" style="width:28px;height:28px;border-radius:50%;"/> ${cleanPlayerName(player)}</span>`).join('')}
                  </div>
                </div>
              </div>
              <div class="sim-result-card sim-boxscore">
                <h3>Box Score</h3>
                <div class="sim-boxscore-team ${simulationState.winner === 'A' ? 'winner' : 'loser'}">
                  <h4>Equipo A · ${simulationState.score.A} puntos</h4>
                  <table>
                    <thead>
                      <tr>
                        <th>Jugador</th>
                        <th>PTS</th>
                        <th>REB</th>
                        <th>AST</th>
                        <th>ROB</th>
                        <th>TAP</th>
                        <th>PER</th>
                        <th>TC</th>
                        <th>3P</th>
                        <th>VAL</th>
                      </tr>
                    </thead>
                    <tbody>${buildRows('A')}</tbody>
                  </table>
                </div>
                <div class="sim-boxscore-team ${simulationState.winner === 'B' ? 'winner' : 'loser'}">
                  <h4>Equipo B · ${simulationState.score.B} puntos</h4>
                  <table>
                    <thead>
                      <tr>
                        <th>Jugador</th>
                        <th>PTS</th>
                        <th>REB</th>
                        <th>AST</th>
                        <th>ROB</th>
                        <th>TAP</th>
                        <th>PER</th>
                        <th>TC</th>
                        <th>3P</th>
                        <th>VAL</th>
                      </tr>
                    </thead>
                    <tbody>${buildRows('B')}</tbody>
                  </table>
                </div>
              </div>
              <div class="sim-actions">
                ${simulationState.inTournamentMatch ? '' : '<button type="button" class="sim-action-button primary" id="sim-replay">Volver a jugar</button>'}
                <button type="button" class="sim-action-button ${simulationState.inTournamentMatch ? 'primary' : ''}" id="sim-finish-lobby">${simulationState.inTournamentMatch ? 'Volver al torneo' : 'Volver al lobby'}</button>
              </div>
            </div>
          </div>
        `;
        document.getElementById('sim-replay')?.addEventListener('click', () => {
          clubState.loading = false;
          startSimulationRoster();
        });
        document.getElementById('ut-open-champ-pack')?.addEventListener('click', () => {
          const out = simulationState.tournamentMatchOutcome;
          if (out) openTournamentChampionPack(out.rewardCardId, out.fallbackCoins);
        });

        document.getElementById('sim-finish-lobby')?.addEventListener('click', () => {
          clubState.loading = false;
          clubState.initialized = true;

          if (simulationState.inTournamentMatch) {
            simulationState.inTournamentMatch = false;
            simulationState.playMode = 'tournament';
            if (simulationState.savedQuickSettings) {
              simulationState.settings = { ...simulationState.savedQuickSettings };
              simulationState.savedQuickSettings = null;
            }
          }

          resetSimulationStateForNewMatch();
          simulationState.phase = 'lobby';
          simulationState.clubView = 'play';
          
          // Forzamos el renderizado del lobby principal de Jugar directamente
          const root = document.getElementById('sim-content');
          if (root) {
            renderUltimatePlayLobby(root);
          } else {
            renderSimulationScreen();
          }
        });
        document.getElementById('sim-reward-toggle')?.addEventListener('click', event => {
          const box = document.getElementById('sim-reward-breakdown');
          if (!box) return;
          const opening = box.hidden;
          box.hidden = !opening;
          event.currentTarget.setAttribute('aria-expanded', String(opening));
          event.currentTarget.textContent = opening ? 'Ocultar desglose ▴' : 'Ver desglose ▾';
        });
        return;
      }
    }

    // ==========================
    // Inicial
    // ==========================
    // Use setTimeout to ensure all scripts are loaded
    setTimeout(() => {
      const { formato, puntuacion } = getFiltrosActivos();
      renderPartidos(formato, puntuacion);
      renderTemporadaPorFormato(formato, puntuacion);
      renderColectivasPorFormato(formato, puntuacion);
      renderClutchPorFormato(formato, puntuacion);
      populatePlayerDropdown();
      renderIndiceJugadores(formato, puntuacion);
      simulationState.phase = 'lobby';
      renderSimulationScreen();

      // Si se recargó con la sesión activa o tras loguearse
      if (sessionStorage.getItem('basket_target_tab') === 'tab-simulacion') {
        sessionStorage.removeItem('basket_target_tab');
        activarPestanaSimulacion();
      }
    }, 100);

    // Procesar autenticación y retorno de Google OAuth de forma robusta
    async function handleAuthReturn() {
      if (!supabaseClient) return;

      const fullUrl = window.location.href;

      // 1. Detectar si la URL trae tokens de Google/Supabase (#access_token=...)
      if (fullUrl.includes('access_token=')) {
        const hashContent = fullUrl.substring(fullUrl.indexOf('#')).replace(/^#+/, '');
        const params = new URLSearchParams(hashContent);
        const accessToken = params.get('access_token');
        const refreshToken = params.get('refresh_token');

        // Limpiar la barra de direcciones de inmediato
        const cleanUrl = window.location.origin + window.location.pathname;
        window.history.replaceState(null, '', cleanUrl);

        if (accessToken && refreshToken) {
          const { data, error } = await supabaseClient.auth.setSession({
            access_token: accessToken,
            refresh_token: refreshToken
          });
          if (!error && data?.session) {
            clubState.session = data.session;
            sessionStorage.removeItem('basket_target_tab');
            await loadClubData();
            activarPestanaSimulacion();
            renderSimulationScreen();
            return;
          }
        }
      }

      // 2. Listener para cambios de sesión e inicios posteriores
      supabaseClient.auth.onAuthStateChange(async (event, session) => {
        if ((event === 'SIGNED_IN' || event === 'INITIAL_SESSION') && session) {
          clubState.session = session;
          await loadClubData();
          
          // Si veníamos de loguearnos con Google o se especificó la pestaña
          if (event === 'SIGNED_IN' || sessionStorage.getItem('basket_target_tab') === 'tab-simulacion') {
            sessionStorage.removeItem('basket_target_tab');
            activarPestanaSimulacion();
          }
          renderSimulationScreen();
        } else if (event === 'SIGNED_OUT') {
          const cleanUrl = window.location.origin + window.location.pathname;
          window.history.replaceState(null, '', cleanUrl);
          clubState.session = null;
          clubState.profile = null;
          renderSimulationScreen();
        }
      });
    }

    handleAuthReturn();
