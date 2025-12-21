import { Column, Entity, JoinColumn, ManyToOne, PrimaryGeneratedColumn } from "typeorm";
import { PropertyStatusEnum } from "../enums/propertyStatus.enum";
import { Country } from "../../country/entities/country.entity";
import { City } from "../../country/entities/city.entity";
import { Parroquish } from "../../country/entities/parroquish.entity";
import { Category } from "../../categories/entities/category.entity";
@Entity('properties')
export class Property {
    @PrimaryGeneratedColumn()
    id!: number;

    @Column({type:'varchar', length:150})
    title!:string;

    @Column({type:'text'})
    description!:string;

    @Column({type:'decimal', precision:12, scale:2})
    price!:number;


    //Measurements
    @Column({type:'decimal', precision:10, scale:2})
    totalArea!:number;

    @Column({type:'decimal',precision:10, scale:2, nullable:true})
    builtArea?:number; //Opcional, no aplica en terrrenos

    //Espacios
    @Column({type:'int'})
    rooms!:number;
    @Column({type:'int'})
    bathrooms!:number;
    @Column({type:'int'})
    parkingSpaces!:number;
    @Column({type:'int'})
    kitchens!:number;

    //Ubicación detallada
    @Column({type:'varchar', length:200})
    address!:string;
    @Column({type:'varchar',length:20})
    zipCode!:string;
    //10 → total de dígitos permitidos, 7 → cuántos van después del punto. Ej:
    //-2.1962745, 12.3456789, -89.1234567
    @Column({type:'decimal',precision:10, scale:7, nullable:true})
    latitude?:number;
    @Column({type:'decimal',precision:10, scale:7,nullable:true})
    longitude?:number;

    //Campos extras
    @Column({type:'int', nullable:true})
    propertyAge?:number; //años de construccion de la propiedad
    @Column({type:'int', nullable:true})
    floorNumber?:number; //Si es apartamento, en que piso
    @Column({type:'int', nullable:true})
    totalFloors?:number; //Si es apartamento, total de pisos en el edificio
    @Column({type:'boolean',default:false})
    furnished!:boolean; //Amoblado?
    @Column({type:'boolean',default:false})
    arePetsAllowed!:boolean;

    

    //Foreign Keys, por cada fk poner la cardinalidad
    @ManyToOne(()=>Country,{nullable:false})
    @JoinColumn({name:'country_id'})
    @Column({name:'country_id', type:'int' , nullable:false})
    countryId!: number;

    @ManyToOne(()=>City,{nullable:false})
    @JoinColumn({name:'city_id'})
    @Column({name:'city_id', type:'int' , nullable:false})
    cityId!: number;
    
    @ManyToOne(()=>Parroquish,{nullable:false})
    @JoinColumn({name:'parrish_id'})
    @Column({name:'parrish_id',type:'int', nullable:false})
    stateId!: number; //parrish

    //Aplicar lo mismo con las demas relaciones
    @ManyToOne(()=>Category,(category)=>category.properties,{nullable:false})
    @JoinColumn({name:'category_id'})
    category!: Category;
    @Column({name:'category_id',nullable:false})
    categoryId!: number;

    @ManyToOne(()=>Country,{nullable:false})
    @JoinColumn({name:'created_by_id'})
    @Column({name:'created_by_id',type:'int', nullable:false})
    createdById!:number;


    @Column({type:'enum',
        enum:PropertyStatusEnum,
        default:PropertyStatusEnum.AVAILABLE,
    })
    status!:PropertyStatusEnum; //available, sold, rented

    @Column({default:true})
    active!:boolean;

}
