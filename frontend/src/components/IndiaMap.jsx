import { ComposableMap, Geographies, Geography } from 'react-simple-maps';
import { useTheme } from '../context/ThemeContext';

const GEO_URL = 'https://raw.githubusercontent.com/Subhash9325/GeoJson-Data-of-Indian-States/master/Indian_States';

const STATE_NAME_TO_CODE = {
  'Assam': 'S03',
  'Kerala': 'S11',
  'Puducherry': 'U07',
  'Tamil Nadu': 'S22',
  'West Bengal': 'S25',
};

function lighten(hex, amount = 30) {
  const num = parseInt(hex.replace('#', ''), 16);
  const r = Math.min(255, (num >> 16) + amount);
  const g = Math.min(255, ((num >> 8) & 0xff) + amount);
  const b = Math.min(255, (num & 0xff) + amount);
  return `#${((r << 16) | (g << 8) | b).toString(16).padStart(6, '0')}`;
}

export default function IndiaMap({ activeStateCodes = [], stateColors = {}, onStateClick }) {
  const { isDark } = useTheme();
  const defaultColor = isDark ? '#1e2235' : '#d1d5db';
  const hoverColor   = isDark ? '#252b40' : '#9ca3af';

  return (
    <ComposableMap
      projection="geoMercator"
      projectionConfig={{ center: [82, 22], scale: 1000 }}
      style={{ width: '100%', height: '100%' }}
    >
      <Geographies geography={GEO_URL}>
        {({ geographies }) =>
          geographies.map(geo => {
            const name = geo.properties.NAME_1 || geo.properties.ST_NM || geo.properties.name || '';
            const code = STATE_NAME_TO_CODE[name];
            const isActive = code && activeStateCodes.includes(code);
            const activeColor = (isActive && stateColors[code]) ? stateColors[code] : '#f97316';

            return (
              <Geography
                key={geo.rsmKey}
                geography={geo}
                onClick={() => isActive && onStateClick && onStateClick(code, name)}
                style={{
                  default: {
                    fill: isActive ? activeColor : defaultColor,
                    stroke: isDark ? '#2d3748' : '#ffffff',
                    strokeWidth: 0.5,
                    outline: 'none',
                    cursor: isActive ? 'pointer' : 'default',
                  },
                  hover: {
                    fill: isActive ? lighten(activeColor) : hoverColor,
                    stroke: isDark ? '#4a5568' : '#ffffff',
                    strokeWidth: 0.5,
                    outline: 'none',
                    cursor: isActive ? 'pointer' : 'default',
                  },
                  pressed: {
                    fill: isActive ? activeColor : defaultColor,
                    outline: 'none',
                  },
                }}
              />
            );
          })
        }
      </Geographies>
    </ComposableMap>
  );
}
