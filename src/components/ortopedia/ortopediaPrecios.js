// Precios al público de ortopedia (lista + 15 %, redondeados al millar), con honorarios, materiales de osteosíntesis e IVA.
// precio null = se cotiza en la valoración según el implante.
export const ortopediaPrecios = {
  "zonas": [
    {
      "id": "rodilla",
      "nombre": "Rodilla"
    },
    {
      "id": "cadera",
      "nombre": "Cadera y pelvis"
    },
    {
      "id": "femur",
      "nombre": "Fémur"
    },
    {
      "id": "tibia",
      "nombre": "Tibia, tarso y pie"
    },
    {
      "id": "humero",
      "nombre": "Húmero"
    },
    {
      "id": "codo",
      "nombre": "Codo"
    },
    {
      "id": "hombro",
      "nombre": "Hombro"
    },
    {
      "id": "antebrazo",
      "nombre": "Antebrazo y carpo"
    },
    {
      "id": "cabeza",
      "nombre": "Mandíbula"
    },
    {
      "id": "otros",
      "nombre": "Otros"
    }
  ],
  "diagnosticos": [
    {
      "zona": "rodilla",
      "nombre": "Rotura de ligamento cruzado",
      "claves": "cruzado lca rodilla cojera pata trasera tplo tta",
      "tecnicas": [
        {
          "nombre": "TPLO · Osteotomía de nivelación de la meseta tibial",
          "precio": 5132000
        },
        {
          "nombre": "TWO · Osteotomía en cuña tibial",
          "precio": 4858000
        },
        {
          "nombre": "TTA · Avance de la tuberosidad tibial",
          "precio": null
        },
        {
          "nombre": "TTA Rapid",
          "precio": null
        },
        {
          "nombre": "Técnica extracapsular",
          "precio": 1642000
        }
      ],
      "nota": "Si el menisco está lesionado, la meniscectomía se suma al procedimiento."
    },
    {
      "zona": "rodilla",
      "nombre": "Lesión de menisco",
      "claves": "menisco rodilla",
      "tecnicas": [
        {
          "nombre": "Meniscectomía",
          "precio": 958000
        }
      ]
    },
    {
      "zona": "rodilla",
      "nombre": "Luxación de rótula",
      "claves": "rotula patela rodilla se sale saltitos raza pequeña",
      "tecnicas": [
        {
          "nombre": "Transposición de la tuberosidad tibial + capsulorrafia",
          "precio": 2983000
        },
        {
          "nombre": "Transposición de la tuberosidad tibial + capsulorrafia + surcoplastia",
          "precio": 1533000
        },
        {
          "nombre": "Reemplazo del surco troclear (PGR press fit)",
          "precio": 4790000
        }
      ],
      "nota": "No todas las luxaciones de rótula necesitan cirugía; el grado se define en la valoración."
    },
    {
      "zona": "rodilla",
      "nombre": "Lesión de ligamento colateral de rodilla",
      "claves": "colateral rodilla",
      "tecnicas": [
        {
          "nombre": "Reconstrucción del ligamento colateral",
          "precio": 1505000
        }
      ]
    },
    {
      "zona": "cadera",
      "nombre": "Luxación de cadera",
      "claves": "cadera luxacion coxofemoral salio",
      "tecnicas": [
        {
          "nombre": "Reducción cerrada",
          "precio": 821000
        },
        {
          "nombre": "Sutura iliotrocantérica",
          "precio": 1847000
        },
        {
          "nombre": "Toggle pin",
          "precio": 2326000
        }
      ]
    },
    {
      "zona": "cadera",
      "nombre": "Displasia de cadera severa o necrosis de cabeza femoral",
      "claves": "displasia cadera artrosis legg perthes necrosis",
      "tecnicas": [
        {
          "nombre": "Artroplastia de cabeza femoral · perro grande",
          "precio": 1368000
        },
        {
          "nombre": "Artroplastia de cabeza femoral · perro pequeño o gato",
          "precio": 1095000
        }
      ]
    },
    {
      "zona": "cadera",
      "nombre": "Fractura de cabeza femoral",
      "claves": "fractura cabeza femur cadera",
      "tecnicas": [
        {
          "nombre": "Osteosíntesis con agujas",
          "precio": 1847000
        }
      ]
    },
    {
      "zona": "cadera",
      "nombre": "Fractura de pelvis",
      "claves": "pelvis ilion acetabulo sacroiliaca atropello",
      "tecnicas": [
        {
          "nombre": "Fractura de ilion con placa",
          "precio": 3367000
        },
        {
          "nombre": "Fractura acetabular con placa",
          "precio": 4064000
        },
        {
          "nombre": "Luxación sacroilíaca con tornillo",
          "precio": 1642000
        }
      ]
    },
    {
      "zona": "femur",
      "nombre": "Fractura de fémur",
      "claves": "femur muslo fractura pata trasera",
      "tecnicas": [
        {
          "nombre": "Fractura de trocánter mayor · banda de tensión",
          "precio": 1574000
        },
        {
          "nombre": "Fractura diafisaria con placa",
          "precio": 4516000
        },
        {
          "nombre": "Fractura diafisaria con clavo interlock",
          "precio": null
        },
        {
          "nombre": "Fractura diafisaria con Tie-In",
          "precio": 3257000
        },
        {
          "nombre": "Fractura distal con placa",
          "precio": 4516000
        },
        {
          "nombre": "Fractura supracondílea · agujas cruzadas",
          "precio": 2532000
        }
      ]
    },
    {
      "zona": "tibia",
      "nombre": "Fractura de tibia",
      "claves": "tibia pierna fractura pata trasera",
      "tecnicas": [
        {
          "nombre": "Fractura de plato tibial · agujas cruzadas",
          "precio": 1889000
        },
        {
          "nombre": "Avulsión de la tuberosidad tibial",
          "precio": 1943000
        },
        {
          "nombre": "Fractura diafisaria con placa",
          "precio": 3503000
        },
        {
          "nombre": "Fractura diafisaria con fijador externo",
          "precio": 1984000
        },
        {
          "nombre": "Fractura distal · agujas cruzadas",
          "precio": 2532000
        }
      ]
    },
    {
      "zona": "tibia",
      "nombre": "Lesiones de tarso y pie",
      "claves": "tarso tobillo calcaneo aquiles tendon pie metatarso",
      "tecnicas": [
        {
          "nombre": "Fractura de calcáneo · banda de tensión",
          "precio": 2463000
        },
        {
          "nombre": "Rotura del tendón de Aquiles (calcáneo común)",
          "precio": 1642000
        },
        {
          "nombre": "Reconstrucción del ligamento colateral de tarso",
          "precio": 1437000
        },
        {
          "nombre": "Fractura de metatarsianos",
          "precio": 1095000
        }
      ]
    },
    {
      "zona": "tibia",
      "nombre": "Artrodesis de tarso",
      "claves": "artrodesis tarso",
      "tecnicas": [
        {
          "nombre": "Artrodesis tarso-metatarsiana con placa",
          "precio": 4105000
        },
        {
          "nombre": "Artrodesis pantarsal con placa",
          "precio": 4653000
        },
        {
          "nombre": "Artrodesis pantarsal con agujas cruzadas",
          "precio": 2874000
        }
      ]
    },
    {
      "zona": "humero",
      "nombre": "Fractura de húmero",
      "claves": "humero brazo fractura pata delantera",
      "tecnicas": [
        {
          "nombre": "Fractura diafisaria con placa",
          "precio": 4188000
        },
        {
          "nombre": "Fractura diafisaria con clavo interlock",
          "precio": null
        },
        {
          "nombre": "Fractura diafisaria con Tie-In",
          "precio": 3257000
        },
        {
          "nombre": "Fractura intercondílea en L · aguja + tornillo",
          "precio": 3148000
        },
        {
          "nombre": "Fractura intercondílea en L · placa + tornillos",
          "precio": 4721000
        },
        {
          "nombre": "Fractura intercondílea en Y",
          "precio": 5748000
        }
      ]
    },
    {
      "zona": "codo",
      "nombre": "Displasia de codo",
      "claves": "displasia codo coronoides ancóneo anconeo ocd",
      "tecnicas": [
        {
          "nombre": "Fragmentación del proceso coronoides",
          "precio": 1368000
        },
        {
          "nombre": "No unión del proceso ancóneo",
          "precio": 2053000
        },
        {
          "nombre": "OCD de cóndilo humeral",
          "precio": 3011000
        }
      ]
    },
    {
      "zona": "codo",
      "nombre": "Luxación de codo",
      "claves": "luxacion codo",
      "tecnicas": [
        {
          "nombre": "Reducción cerrada",
          "precio": 821000
        },
        {
          "nombre": "Tornillos + cerclaje",
          "precio": 1505000
        }
      ]
    },
    {
      "zona": "codo",
      "nombre": "Fractura de olécranon",
      "claves": "olecranon codo fractura",
      "tecnicas": [
        {
          "nombre": "Banda de tensión",
          "precio": 2463000
        },
        {
          "nombre": "Placa + tornillos",
          "precio": 3284000
        }
      ]
    },
    {
      "zona": "codo",
      "nombre": "Higroma de codo",
      "claves": "higroma codo bolsa",
      "tecnicas": [
        {
          "nombre": "Tratamiento quirúrgico",
          "precio": 1368000
        }
      ]
    },
    {
      "zona": "hombro",
      "nombre": "Lesiones de hombro",
      "claves": "hombro ocd biceps tendon contractura infraespinoso",
      "tecnicas": [
        {
          "nombre": "OCD de cabeza humeral",
          "precio": 3011000
        },
        {
          "nombre": "Tenotomía del bíceps braquial",
          "precio": 3011000
        },
        {
          "nombre": "Tenodesis del bíceps braquial",
          "precio": 3011000
        },
        {
          "nombre": "Tenodesis bicipital · tornillo + arandela",
          "precio": 3079000
        },
        {
          "nombre": "Contractura del supra/infraespinoso",
          "precio": 2326000
        },
        {
          "nombre": "Infiltración articular",
          "precio": 411000
        }
      ]
    },
    {
      "zona": "hombro",
      "nombre": "Fractura de escápula",
      "claves": "escapula omoplato fractura",
      "tecnicas": [
        {
          "nombre": "Con cerclajes",
          "precio": 3011000
        },
        {
          "nombre": "Con placa + tornillos",
          "precio": 3996000
        }
      ]
    },
    {
      "zona": "antebrazo",
      "nombre": "Fractura de radio y cúbito",
      "claves": "radio cubito antebrazo fractura pata delantera",
      "tecnicas": [
        {
          "nombre": "Fractura de radio con placa",
          "precio": 3832000
        },
        {
          "nombre": "Fractura de radio con fijador externo",
          "precio": 2395000
        },
        {
          "nombre": "Fractura distal de radio · placa en T",
          "precio": 3627000
        },
        {
          "nombre": "Fractura de metacarpianos",
          "precio": 1095000
        }
      ]
    },
    {
      "zona": "antebrazo",
      "nombre": "Deformidad del antebrazo",
      "claves": "curvatura antebrazo crecimiento angular cubito",
      "tecnicas": [
        {
          "nombre": "Osteotomía / ostectomía de cúbito",
          "precio": 1642000
        }
      ]
    },
    {
      "zona": "antebrazo",
      "nombre": "Lesiones de carpo",
      "claves": "carpo muñeca hiperextension artrodesis colateral pulgar",
      "tecnicas": [
        {
          "nombre": "Reconstrucción del ligamento colateral de carpo",
          "precio": 1711000
        },
        {
          "nombre": "Tenotomía del abductor largo del pulgar",
          "precio": 1505000
        },
        {
          "nombre": "Artrodesis pancarpal con placa",
          "precio": 4653000
        },
        {
          "nombre": "Artrodesis pancarpal con agujas cruzadas",
          "precio": 2874000
        },
        {
          "nombre": "Infiltración de carpo",
          "precio": 411000
        }
      ]
    },
    {
      "zona": "cabeza",
      "nombre": "Fractura de mandíbula",
      "claves": "mandibula boca quijada fractura",
      "tecnicas": [
        {
          "nombre": "Con cerclajes",
          "precio": 684000
        },
        {
          "nombre": "Fractura de sínfisis mandibular",
          "precio": 684000
        },
        {
          "nombre": "Con placa + tornillos",
          "precio": 3148000
        }
      ]
    },
    {
      "zona": "cabeza",
      "nombre": "Tumor en mandíbula",
      "claves": "tumor mandibula boca masa",
      "tecnicas": [
        {
          "nombre": "Mandibulectomía",
          "precio": 2326000
        }
      ]
    },
    {
      "zona": "otros",
      "nombre": "Amputación",
      "claves": "amputacion miembro pata falange dedo",
      "tecnicas": [
        {
          "nombre": "Amputación de miembro · perro",
          "precio": 1847000
        },
        {
          "nombre": "Amputación de miembro · gato",
          "precio": 1505000
        },
        {
          "nombre": "Amputación de falange",
          "precio": 890000
        }
      ]
    },
    {
      "zona": "otros",
      "nombre": "Retiro de implantes",
      "claves": "retiro placa agujas fijador implantes",
      "tecnicas": [
        {
          "nombre": "Agujas",
          "precio": 684000
        },
        {
          "nombre": "Fijador externo",
          "precio": 684000
        },
        {
          "nombre": "Placa",
          "precio": 1095000
        }
      ]
    },
    {
      "zona": "otros",
      "nombre": "Lesión de tendón",
      "claves": "tendon tenorrafia corte",
      "tecnicas": [
        {
          "nombre": "Tenorrafia",
          "precio": 1095000
        },
        {
          "nombre": "Tenorrafia + fijador externo",
          "precio": 1300000
        }
      ]
    },
    {
      "zona": "otros",
      "nombre": "Biopsia de hueso",
      "claves": "biopsia hueso tumor oseo",
      "tecnicas": [
        {
          "nombre": "Biopsia ósea",
          "precio": 1026000
        }
      ]
    }
  ]
};
