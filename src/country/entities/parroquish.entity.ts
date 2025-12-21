import { User } from "../../users/entities/user.entity";
import { Column, CreateDateColumn, Entity, JoinColumn, ManyToMany, ManyToOne, PrimaryGeneratedColumn, UpdateDateColumn } from "typeorm";
import { City } from "./city.entity";

@Entity('parishes')
export class Parroquish {
    @PrimaryGeneratedColumn()
    id!: number;

    @Column()
    name!: string;

    //Relations | Primer argumento=Funcion flecha con nombre de entidad relacionada
    //            Segundo argumento=Objecto para saber si es nullable o no
    @ManyToOne(() => User, { nullable: false })
    //Nombre del campo asociado
    @JoinColumn({ name: 'created_by_id' })

    @Column({ name: 'created_by_id' })
    createdById!: number;

    @ManyToOne(() => City, (city) => city.parishes, { nullable: false })
    @JoinColumn({ name: 'city_id' })
    city!: City;

    @Column({ name: 'city_id' })
    cityId!: number;



    @CreateDateColumn()
    createdAt!: Date;

    @UpdateDateColumn()
    updatedAt!: Date;

    @Column({ default: true })
    active!: boolean;
}

