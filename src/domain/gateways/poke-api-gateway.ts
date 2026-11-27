export interface PokeApiPokemonData {
  name: string;
  image: string;
  hp: number;
  attack: number;
  defense: number;
  types: string[];
}

export interface IPokeApiGateway {
  findByName(name: string): Promise<PokeApiPokemonData>;
}
