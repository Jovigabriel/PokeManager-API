
import { describe, expect, it } from '@jest/globals';
import { Pokemon, PokemonProps } from '@domain/entities/pokemon';

const valid = (overrides: Partial<PokemonProps> = {}): PokemonProps => ({
  id: 'pk-1',
  name: 'pikachu',
  image: 'https://example.com/pikachu.png',
  hp: 35,
  attack: 55,
  defense: 40,
  types: ['electric'],
  trainerId: null,
  ...overrides,
});

describe('Pokemon — regras da entidade', () => {
  it('cria Pokémon com nível inicial 1', () => {
    const pokemon = new Pokemon(valid());

    expect(pokemon.id).toBe('pk-1');
    expect(pokemon.name).toBe('pikachu');
    expect(pokemon.image).toContain('pikachu.png');
    expect(pokemon.hp).toBe(35);
    expect(pokemon.attack).toBe(55);
    expect(pokemon.defense).toBe(40);
    expect(pokemon.types).toEqual(['electric']);
    expect(pokemon.trainerId).toBeNull();
    expect(pokemon.level).toBe(1);
  });

  it('aceita nível inicial válido e associação ao treinador', () => {
    const pokemon = new Pokemon(
      valid({ level: 12, trainerId: 'ash' }),
    );

    expect(pokemon.level).toBe(12);
    expect(pokemon.trainerId).toBe('ash');
  });

  it.each(['', ' ', '\t'])(
    'rejeita nome vazio (%p)',
    (name) => {
      expect(() => new Pokemon(valid({ name }))).toThrow(
        'Pokemon name is required',
      );
    },
  );

  it.each([0, -1])(
    'rejeita HP não positivo: %i',
    (hp) => {
      expect(() => new Pokemon(valid({ hp }))).toThrow(
        'Pokemon HP must be greater than zero',
      );
    },
  );

  it.each([0, -2])(
    'rejeita ataque não positivo: %i',
    (attack) => {
      expect(() => new Pokemon(valid({ attack }))).toThrow(
        'Pokemon attack must be greater than zero',
      );
    },
  );

  it.each([0, -5])(
    'rejeita defesa não positiva: %i',
    (defense) => {
      expect(() => new Pokemon(valid({ defense }))).toThrow(
        'Pokemon defense must be greater than zero',
      );
    },
  );

  it('rejeita ausência de tipos', () => {
    expect(() => new Pokemon(valid({ types: [] }))).toThrow(
      'Pokemon must have at least one type',
    );
  });

  it.each([0, -3])(
    'rejeita nível inicial não positivo: %i',
    (level) => {
      expect(() => new Pokemon(valid({ level }))).toThrow(
        'Pokemon level must be greater than zero',
      );
    },
  );

  it('atualiza o nível com valor válido', () => {
    const pokemon = new Pokemon(valid());

    pokemon.updateLevel(9);

    expect(pokemon.level).toBe(9);
  });

  it.each([0, -1])(
    'não atualiza nível inválido: %i',
    (level) => {
      const pokemon = new Pokemon(valid({ level: 4 }));

      expect(() => pokemon.updateLevel(level)).toThrow(
        'Pokemon level must be greater than zero',
      );

      expect(pokemon.level).toBe(4);
    },
  );

  it('libera Pokémon do treinador', () => {
    const pokemon = new Pokemon(
      valid({ trainerId: 'ash' }),
    );

    pokemon.removeTrainer();

    expect(pokemon.trainerId).toBeNull();
  });
});
