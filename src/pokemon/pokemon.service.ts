import { Injectable, BadRequestException, InternalServerErrorException, NotFoundException } from '@nestjs/common';
import { CreatePokemonDto } from './dto/create-pokemon.dto';
import { UpdatePokemonDto } from './dto/update-pokemon.dto';
import { isValidObjectId, Model } from 'mongoose';
import { Pokemon } from './entities/pokemon.entity';
import { InjectModel } from '@nestjs/mongoose';
import { PaginationDto } from 'src/common/dto/pagination.dto';

@Injectable()
export class PokemonService {

  constructor(
    @InjectModel(Pokemon.name)
    private readonly pokemonModel: Model<Pokemon>
  ){}

  async create(createPokemonDto: CreatePokemonDto) {
    createPokemonDto.name = createPokemonDto.name.toLocaleLowerCase();

    try{
      const pokemon = await this.pokemonModel.create( createPokemonDto );
      return pokemon;
    }catch(error){
      if( error.code === 11000){
        throw new BadRequestException(`El Pokemon existe en la db ${ JSON.stringify( error.keyValue )}`)
      }
      console.log(error);
      throw new InternalServerErrorException(`No se puede crear un pokemon - revise el log`)
    }
  }

findAll( paginationDto: PaginationDto ) {

  const { limit = 10, offset = 0 } = paginationDto;

  return this.pokemonModel.find()
    .limit( limit )
    .skip( offset )
    .sort({
      no: 1
    })
    .select('-__v');
}

async findOne(term: string) {
  let pokemon: Pokemon | null = null;

  // Buscar por número
  if (!isNaN(+term)) {
    pokemon = await this.pokemonModel.findOne({ no: +term });
  }

  // Buscar por MongoID
  if (!pokemon && isValidObjectId(term)) {
    pokemon = await this.pokemonModel.findById(term);
  }

  // Buscar por nombre
  if (!pokemon) {
    pokemon = await this.pokemonModel.findOne({ name: term.toLowerCase().trim() });
  }

  if (!pokemon) throw new NotFoundException(`Pokemon con id, nombre o no "${term}" no encontrado`);

  return pokemon;
}

update(term: string, updatePokemonDto: UpdatePokemonDto) {
  return `This action updates a #${term} pokemon`;
}

remove(term: string) {
  return `This action removes a #${term} pokemon`;
}
}